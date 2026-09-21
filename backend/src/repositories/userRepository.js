const db = require('../db')

function findAll() {
  return db('users')
    .select(
      'id',
      'first_name',
      'last_name',
      'email',
      'role',
      'rank',
      'phone',
      'created_at',
      'updated_at',
      'duty_title' /*TJF*/
    )
}

function findById(id) {
  return db('users')
    .where({ id })
    .first()
}

function findByEmail(email) {
  return db('users')
    .where({ email })
    .first()
}

function createUser(userData) {
  return db('users')
    .insert(userData)
    .returning([
      'id',
      'first_name',
      'last_name',
      'email',
      'role',
      'rank',
      'phone',
      'created_at',
      'updated_at',
      'duty_title' /*TJF*/
    ])
}

function updateUser(id, changes) {
  return db('users')
    .where({ id })
    .update(changes)
    .returning([
      'id',
      'first_name',
      'last_name',
      'email',
      'role',
      'rank',
      'phone',
      'duty_title',
      'created_at',
      'updated_at'
    ])
}

function deleteUser(id) {
  return db('users')
    .where({ id })
    .del()
}

function updatePassword(id, passwordHash) {
  return db('users')
    .where({ id })
    .update({
      password_hash: passwordHash
    })
}

function setPasswordResetToken(id, token, expires) {
  return db('users')
    .where({ id })
    .update({
      password_reset_token: token,
      password_reset_expires: expires
    })
}

function findByPasswordResetToken(token) {
  return db('users')
    .where({ password_reset_token: token })
    .where('password_reset_expires', '>', new Date())
    .first()
}

function clearPasswordResetToken(id) {
  return db('users')
    .where({ id })
    .update({
      password_reset_token: null,
      password_reset_expires: null
    })
}

module.exports = {
  findAll,
  findById,
  findByEmail,
  createUser,
  updateUser,
  updatePassword,
  deleteUser,
  setPasswordResetToken,
  findByPasswordResetToken,
  clearPasswordResetToken
}