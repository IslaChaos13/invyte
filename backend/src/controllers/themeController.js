const themeRepository = require('../repositories/themeRepository')

async function getThemes(req, res, next) {
  try {
    const themes = await themeRepository.findAll()

    res.status(200).json({
      themes
    })
  } catch (error) {
    next(error)
  }
}

async function getThemeById(req, res, next) {
  try {
    const theme = await themeRepository.findById(req.params.id)

    if (!theme) {
      return res.status(404).json({
        message: 'Theme not found'
      })
    }

    res.status(200).json({
      theme
    })
  } catch (error) {
    next(error)
  }
}

async function createTheme(req, res, next) {
  try {
    const {
      name,
      description,
      css_file
    } = req.body

    if (!name || !css_file) {
      return res.status(400).json({
        message: 'Name and css_file are required'
      })
    }

    const [theme] = await themeRepository.createTheme({
      name,
      description,
      css_file
    })

    res.status(201).json({
      theme
    })
  } catch (error) {
    next(error)
  }
}

async function deleteTheme(req, res, next) {
  try {
    const theme = await themeRepository.findById(req.params.id)

    if (!theme) {
      return res.status(404).json({
        message: 'Theme not found'
      })
    }

    await themeRepository.deleteTheme(req.params.id)

    res.status(200).json({
      message: 'Theme deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getThemes,
  getThemeById,
  createTheme,
  deleteTheme
}