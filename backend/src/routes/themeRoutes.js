const express = require('express')
const themeController = require('../controllers/themeController')

const router = express.Router()

router.get('/', themeController.getThemes)

module.exports = router