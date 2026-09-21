const express = require('express')

const eventController = require('../controllers/eventController')
const auth = require('../middleware/auth')
const allowRoles = require('../middleware/permissions')

const router = express.Router()

router.get(
  '/',
  auth,
  eventController.getAllEvents
)

router.get(
  '/mine',
  auth,
  allowRoles('host', 'admin'),
  eventController.getMyEvents
)

router.get(
  '/share/:shareCode',
  eventController.getEventByShareCode
)

router.get(
  '/:id/summary',
  auth,
  allowRoles('host', 'admin'),
  eventController.getEventSummary
)

router.get(
  '/:id',
  auth,
  eventController.getEventById
)

router.post(
  '/',
  auth,
  allowRoles('host', 'admin'),
  eventController.createEvent
)

router.put(
  '/:id',
  auth,
  allowRoles('host', 'admin'),
  eventController.updateEvent
)

router.delete(
  '/:id',
  auth,
  allowRoles('host', 'admin'),
  eventController.deleteEvent
)

router.post(
  '/:id/invite',
  auth,
  allowRoles('host', 'admin'),
  eventController.sendInvite
)

router.get(
  '/:id/calendar',
  auth,
  eventController.downloadCalendarFile
)

router.put(
  '/:id/share-code',
  auth,
  allowRoles('host', 'admin'),
  eventController.regenerateShareCode
)

router.post(
  '/:id/cohosts',
  auth,
  allowRoles('host', 'admin'),
  eventController.addCohost
)

router.get(
  '/:id/cohosts',
  auth,
  eventController.getCohosts
)

router.delete(
  '/:id/cohosts/:userId',
  auth,
  allowRoles('host', 'admin'),
  eventController.removeCohost
)

module.exports = router