import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import { login } from '../src/modules/auth/auth.controller.js'
import { User } from '../src/modules/users/user.model.js'

const originalFindOne = User.findOne

afterEach(() => {
  User.findOne = originalFindOne
})

function responseDouble() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return body
    },
  }
}

test('rejects login when email or password is missing', async () => {
  const res = responseDouble()

  await login({ body: { email: '' } }, res)

  assert.equal(res.statusCode, 400)
  assert.equal(res.body.message, 'Email y contraseña son obligatorios')
})

test('rejects invalid login credentials', async () => {
  User.findOne = async () => null
  const res = responseDouble()

  await login(
    { body: { email: 'unknown@example.com', password: 'wrong-password' } },
    res,
  )

  assert.equal(res.statusCode, 401)
  assert.equal(res.body.message, 'Credenciales inválidas')
})

test('returns a token for valid credentials', async () => {
  const passwordHash = await bcrypt.hash('correct-password', 4)
  User.findOne = async () => ({
    id: 10,
    name: 'Cliente',
    email: 'cliente@example.com',
    role: 'client',
    active: true,
    tokenVersion: 0,
    passwordHash,
  })
  const res = responseDouble()

  await login(
    { body: { email: 'cliente@example.com', password: 'correct-password' } },
    res,
  )

  assert.equal(res.statusCode, null)
  assert.equal(res.body.ok, true)
  assert.equal(typeof res.body.token, 'string')
  assert.equal(res.body.user.role, 'client')
})
