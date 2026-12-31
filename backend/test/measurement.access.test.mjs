import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { Client } from '../src/modules/clients/client.model.js'
import { Measurement } from '../src/modules/measurements/measurement.model.js'
import { listMyMeasurements } from '../src/modules/measurements/measurements.controller.js'

const originalFindOne = Client.findOne
const originalFindAndCountAll = Measurement.findAndCountAll

afterEach(() => {
  Client.findOne = originalFindOne
  Measurement.findAndCountAll = originalFindAndCountAll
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

test('lists measurements only through the authenticated client profile', async () => {
  let queryUsed
  Client.findOne = async ({ where }) => {
    assert.deepEqual(where, { userId: 101 })
    return { id: 202 }
  }
  Measurement.findAndCountAll = async (query) => {
    queryUsed = query
    return { count: 0, rows: [] }
  }
  const res = responseDouble()

  await listMyMeasurements(
    { user: { id: 101 }, query: {} },
    res,
  )

  assert.equal(res.statusCode, null)
  assert.deepEqual(queryUsed.where, { clientId: 202 })
  assert.deepEqual(res.body.measurements, [])
})

test('does not list measurements without a client profile', async () => {
  Client.findOne = async () => null
  const res = responseDouble()

  await listMyMeasurements(
    { user: { id: 999 }, query: {} },
    res,
  )

  assert.equal(res.statusCode, 404)
  assert.equal(res.body.message, 'Perfil de cliente no encontrado')
})
