import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { User } from '../src/modules/users/user.model.js'
import { Notification } from '../src/modules/notifications/notification.model.js'
import {
  buildConditionKey,
  resolveConditionNotification,
  syncConditionNotificationForAdmins,
} from '../src/modules/notifications/notification.service.js'

const originalFindAll = User.findAll
const originalFindOne = Notification.findOne
const originalCreate = Notification.create
const originalUpdate = Notification.update

afterEach(() => {
  User.findAll = originalFindAll
  Notification.findOne = originalFindOne
  Notification.create = originalCreate
  Notification.update = originalUpdate
})

test('builds stable condition keys', () => {
  assert.equal(
    buildConditionKey('client_without_routine', 7),
    'client_without_routine:7:current',
  )
})

test('creates one condition notification for each active administrator', async () => {
  User.findAll = async () => [{ id: 1 }, { id: 2 }]
  Notification.findOne = async () => null
  const created = []
  Notification.create = async (values) => {
    created.push(values)
    return values
  }

  const result = await syncConditionNotificationForAdmins({
    clientId: 7,
    type: 'client_without_active_routine',
    title: 'Sin rutina activa',
    message: 'El cliente no tiene una rutina activa.',
    conditionKey: 'client_without_active_routine:7:current',
  })

  assert.equal(result.length, 2)
  assert.deepEqual(
    created.map((notification) => notification.recipientUserId),
    [1, 2],
  )
  assert.equal(created[0].category, 'condition')
})

test('resolves only unresolved notifications for the condition', async () => {
  let query
  Notification.update = async (values, options) => {
    query = { values, options }
    return [1, [{ id: 10 }]]
  }

  const result = await resolveConditionNotification({
    conditionKey: 'client_without_active_routine:7:current',
  })

  assert.equal(result.length, 1)
  assert.equal(query.values.resolutionType, 'automatic')
  assert.equal(query.options.where.category, 'condition')
  assert.equal(query.options.where.resolvedAt, null)
})
