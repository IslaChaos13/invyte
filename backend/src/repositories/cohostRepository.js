const db = require('../db')

function findByEventId(eventId) {
  return db('event_cohosts')
    .join('users', 'event_cohosts.user_id', 'users.id')
    .where('event_cohosts.event_id', eventId)
    .select(
      'users.id',
      'users.first_name',
      'users.last_name',
      'users.email',
      'users.role',
      'users.duty_title'
    )
}

function findByEventAndUser(eventId, userId) {
  return db('event_cohosts')
    .where({
      event_id: eventId,
      user_id: userId
    })
    .first()
}

function addCohost(eventId, userId) {
  return db('event_cohosts')
    .insert({
      event_id: eventId,
      user_id: userId
    })
    .returning('*')
}

function removeCohost(eventId, userId) {
  return db('event_cohosts')
    .where({
      event_id: eventId,
      user_id: userId
    })
    .del()
}

function isCohost(eventId, userId) {
  return db('event_cohosts')
    .where({
      event_id: eventId,
      user_id: userId
    })
    .first()
}

module.exports = {
  findByEventId,
  findByEventAndUser,
  addCohost,
  removeCohost,
  isCohost
}