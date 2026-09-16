const express = require('express')
const adminController = require('../controllers/adminController')
const userController = require('../controllers/userController')
const auth = require('../middleware/auth')
const allowRoles = require('../middleware/permissions')
const router = express.Router()


router.post(
  '/users',
  auth,
  allowRoles('admin'),
  adminController.createUser
)

router.put(
  '/users/:id',
  auth,
  allowRoles('admin'),
  adminController.updateUser
)

router.delete(
  '/users/:id',
  auth,
  allowRoles('admin'),
  userController.deleteUser
)

router.get(
  '/events',
  auth,
  allowRoles('admin'),
  adminController.getAllEvents
)

router.get(
  '/events/:id',
  auth,
  allowRoles('admin'),
  adminController.getEventById
)

router.post(
  '/events',
  auth,
  allowRoles('admin'),
  adminController.createEvent
)

router.put(
  '/events/:id',
  auth,
  allowRoles('admin'),
  adminController.updateEvent
)

router.put(
  '/users/:id/password',
  auth,
  allowRoles('admin'),
  adminController.updateUserPassword
)

router.put(
  '/users/:id/duty-title',
  auth,
  allowRoles('admin'),
  adminController.updateUserDutyTitle
)

router.delete(
  '/events/:id',
  auth,
  allowRoles('admin'),
  adminController.deleteEvent
)

router.get(
  '/audit-logs',
  auth,
  allowRoles('admin'),
  adminController.getAuditLogs
)

router.get(
  '/audit-logs/event/:eventId',
  auth,
  allowRoles('admin'),
  adminController.getAuditLogsByEvent
)

router.get(
  '/audit-logs/user/:userId',
  auth,
  allowRoles('admin'),
  adminController.getAuditLogsByUser
)

module.exports = router