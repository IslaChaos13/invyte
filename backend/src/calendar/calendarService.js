const { createEvent } = require('ics')

function generateIcs(event) {
  return new Promise((resolve, reject) => {
    const eventDate = event.event_date
      .toISOString()
      .split('T')[0]

    const [year, month, day] =
      eventDate.split('-').map(Number)

    const [startHour, startMinute] =
      event.start_time.split(':').map(Number)

    const [endHour, endMinute] =
      event.end_time.split(':').map(Number)

    const calendarEvent = {
      start: [
        year,
        month,
        day,
        startHour,
        startMinute
      ],

      end: [
        year,
        month,
        day,
        endHour,
        endMinute
      ],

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