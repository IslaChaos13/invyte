const db = require('../db')

function findAll() {
  return db('rsvps')
    .select('*')
}

function findById(id) {
  return db('rsvps')
    .where({ id })
    .first()
}

function findByEventId(eventId) {
  return db('rsvps')
    .where({ event_id: eventId })
    .select('*')
}

function findByUserId(userId) {
  return db('rsvps')
    .where({ user_id: userId })
    .select('*')
}
/* TJF START */
function findByUserIdWithEventDetails(userId) {
  return db('rsvps')
    .join('events', 'rsvps.event_id', 'events.id')
    .where('rsvps.user_id', userId)
    .whereNot('rsvps.status', 'cancelled')
    .select(
      'rsvps.id',
      'rsvps.event_id',
      'rsvps.name',
      'rsvps.status',
      'rsvps.confirmation_number',
      'rsvps.meal_preference',
      'events.name as event_name',
      'events.event_date',
      'events.start_time',
      'events.location',
      'events.description'
    )
    .orderBy('events.event_date', 'asc')
}

/* TJF END */
function findByConfirmationNumber(confirmationNumber) {
  return db('rsvps')
    .where({ confirmation_number: confirmationNumber })
    .first()
}

function createRsvp(rsvpData) {
  return db('rsvps')
    .insert(rsvpData)
    .returning('*')
}

function updateRsvp(id, changes) {
  return db('rsvps')
    .where({ id })
    .update({
      ...changes,
      updated_at: db.fn.now()
    })
    .returning('*')
}

function deleteRsvp(id) {
  return db('rsvps')
    .where({ id })
    .del()
}

function countConfirmedByEventId(eventId) {
  return db('rsvps')
    .where({
      event_id: eventId,
      status: 'confirmed'
    })
    .count('id as count')
    .first()
}

function getSummaryByEventId(eventId) {
  return db('rsvps')
    .where({ event_id: eventId })
    .select(
      db.raw('count(*) as total'),
      db.raw(
        "count(*) filter (where status = 'confirmed') as confirmed"
      ),
      db.raw(
        "count(*) filter (where status = 'cancelled') as cancelled"
      ),
      db.raw(
        "count(*) filter (where status = 'declined') as declined"
      )
    )
    .first()
}

module.exports = {
  findAll,
  findById,
  findByEventId,
  findByUserId,
  findByUserIdWithEventDetails,
  findByConfirmationNumber,
  createRsvp,
  updateRsvp,
  deleteRsvp,
  countConfirmedByEventId,
  getSummaryByEventId
}