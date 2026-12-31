import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { env } from '../src/config/env.js'
import { authenticateToken } from '../src/middlewares/auth.middleware.js'
import { User } from '../src/modules/users/user.model.js'

const originalFindByPk = User.findByPk

afterEach(() => {
  User.findByPk = originalFindByPk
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
      return this
    },
  }
}

function requestWithToken(token) {
  return {
    headers: {
      authorization: `Bearer ${token}`,
    },
  }
}

function validToken(overrides = {}) {
  return jwt.sign(
    {
      id: 10,
      role: 'client',
      tokenVersion: 0,
      ...overrides,
    },
    env.jwtSecret,
    { expiresIn: '1h' },
  )
}

test('rejects a missing token', async () => {
  const res = responseDouble()

  await authenticateToken({ headers: {} }, res, () => {})

  assert.equal(res.statusCode, 401)
  assert.equal(res.body.message, 'Token no enviado')
})

test('rejects an invalid token', async () => {
  const res = responseDouble()

  await authenticateToken(requestWithToken('not-a-jwt'), res, () => {})

  assert.equal(res.statusCode, 401)
  assert.equal(res.body.message, 'Token inválido o expirado')
})

test('rejects an expired token', async () => {
  const token = jwt.sign(
    { id: 10, role: 'client', tokenVersion: 0 },
    env.jwtSecret,
    { expiresIn: -1 },
  )
  const res = responseDouble()

  await authenticateToken(requestWithToken(token), res, () => {})

  assert.equal(res.statusCode, 401)
  assert.equal(res.body.message, 'Token inválido o expirado')
})

test('rejects an inactive user even with a valid token', async () => {
  User.findByPk = async () => ({
    id: 10,
    name: 'Cliente inactivo',
    email: 'inactivo@example.com',
    role: 'client',
    active: false,
    tokenVersion: 0,
  })
  const res = responseDouble()

  await authenticateToken(requestWithToken(validToken()), res, () => {})

  assert.equal(res.statusCode, 403)
  assert.equal(res.body.message, 'Usuario inactivo')
})

test('rejects a token whose version no longer matches the user', async () => {
  User.findByPk = async () => ({
    id: 10,
    name: 'Cliente',
    email: 'cliente@example.com',
    role: 'client',
    active: true,
    tokenVersion: 2,
  })
  const res = responseDouble()

  await authenticateToken(
    requestWithToken(validToken({ tokenVersion: 1 })),
    res,
    () => {},
  )

  assert.equal(res.statusCode, 401)
  assert.match(res.body.message, /sesión dejó de ser válida/i)
})

test('accepts a valid token for an active user with the current version', async () => {
  User.findByPk = async () => ({
    id: 10,
    name: 'Cliente',
    email: 'cliente@example.com',
    role: 'client',
    active: true,
    tokenVersion: 0,
  })
  const res = responseDouble()
  let nextCalled = false

  await authenticateToken(
    requestWithToken(validToken()),
    res,
    () => {
      nextCalled = true
    },
  )

  assert.equal(res.statusCode, null)
  assert.equal(nextCalled, true)
  assert.equal(res.body, null)
})
