const express = require('express')
const router = express.Router()

const themeController = require('../controllers/themeController')
const auth = require('../middleware/auth')
const allowRoles = require('../middleware/permissions')

router.get(
  '/',
  auth,
  themeController.getThemes
)

router.get(
  '/:id',
  auth,
  themeController.getThemeById
)

router.post(
  '/',
  auth,
  allowRoles('host', 'admin'),
  themeController.createTheme
)

module.exports = router