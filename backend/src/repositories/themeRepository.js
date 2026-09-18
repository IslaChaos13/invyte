const db = require('../db')

function findAll() {
  return db('themes').select('*')
}

function findById(id) {
  return db('themes')
    .where({ id })
    .first()
}

function createTheme(themeData) {
  return db('themes')
    .insert(themeData)
    .returning('*')
}

module.exports = {
  findAll,
  findById,
  createTheme
}