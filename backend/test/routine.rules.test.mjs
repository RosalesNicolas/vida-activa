import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { sequelize } from '../src/database/connection.js'
import { Routine } from '../src/modules/routines/routine.model.js'
import { activateRoutine } from '../src/modules/routines/routines.controller.js'

const originalTransaction = sequelize.transaction
const originalFindByPk = Routine.findByPk
const originalUpdate = Routine.update

afterEach(() => {
  sequelize.transaction = originalTransaction
  Routine.findByPk = originalFindByPk
  Routine.update = originalUpdate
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

test('activating a routine deactivates other active routines of the same client', async () => {
  const transaction = {
    commit: async () => {},
    rollback: async () => {},
  }
  const routine = {
    id: 20,
    clientId: 7,
    active: false,
    save: async () => {},
  }
  const calls = []

  sequelize.transaction = async () => transaction
  Routine.findByPk = async () => routine
  Routine.update = async (values, options) => {
    calls.push({ values, options })
  }
  const res = responseDouble()

  await activateRoutine({ params: { id: '20' } }, res)

  assert.equal(res.statusCode, null)
  assert.equal(res.body.ok, true)
  assert.deepEqual(calls[0].values, { active: false })
  assert.deepEqual(calls[0].options.where, {
    clientId: 7,
    active: true,
  })
  assert.equal(routine.active, true)
})
