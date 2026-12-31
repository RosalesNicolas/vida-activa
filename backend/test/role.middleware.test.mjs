import test from 'node:test'
import assert from 'node:assert/strict'
import { authorizeRoles } from '../src/middlewares/role.middleware.js'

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

test('rejects requests without an authenticated user', () => {
  const req = {}
  const res = responseDouble()
  let nextCalled = false

  authorizeRoles('admin')(req, res, () => {
    nextCalled = true
  })

  assert.equal(res.statusCode, 401)
  assert.equal(res.body.message, 'Usuario no autenticado')
  assert.equal(nextCalled, false)
})

test('rejects users whose role is not allowed', () => {
  const req = { user: { role: 'client' } }
  const res = responseDouble()
  let nextCalled = false

  authorizeRoles('admin')(req, res, () => {
    nextCalled = true
  })

  assert.equal(res.statusCode, 403)
  assert.equal(
    res.body.message,
    'No tenés permisos para acceder a este recurso',
  )
  assert.equal(nextCalled, false)
})

test('allows users whose role is explicitly allowed', () => {
  const req = { user: { role: 'admin' } }
  const res = responseDouble()
  let nextCalled = false

  authorizeRoles('admin')(req, res, () => {
    nextCalled = true
  })

  assert.equal(res.statusCode, null)
  assert.equal(res.body, null)
  assert.equal(nextCalled, true)
})
