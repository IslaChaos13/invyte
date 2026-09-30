const { createEvent } = require('ics')
const { DateTime } = require('luxon')

function generateIcs(event) {
  return new Promise((resolve, reject) => {
    const eventDate = event.event_date
      .toISOString()
      .split('T')[0]

    const startDateTime = DateTime.fromISO(
      `${eventDate}T${event.start_time}`,
      {
        zone: event.timezone
      }
    ).toUTC()

    const endDateTime = DateTime.fromISO(
      `${eventDate}T${event.end_time}`,
      {
        zone: event.timezone
      }
    ).toUTC()

    const calendarEvent = {
      start: [
        startDateTime.year,
        startDateTime.month,
        startDateTime.day,
        startDateTime.hour,
        startDateTime.minute
      ],

      startInputType: 'utc',

      end: [
        endDateTime.year,
        endDateTime.month,
        endDateTime.day,
        endDateTime.hour,
        endDateTime.minute
      ],

      endInputType: 'utc',

      title: event.name,

      description: event.description || '',

      location: event.location || '',

      status: 'CONFIRMED',

      busyStatus: 'BUSY'
    }

    createEvent(calendarEvent, (error, value) => {
      if (error) {
        return reject(error)
      }

      resolve(value)
    })
  })
}

module.exports = {
  generateIcs
}