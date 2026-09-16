const themes = require('../config/themes')

function getThemes(req, res) {
  res.status(200).json({
    themes
  })
}

module.exports = {
  getThemes
}