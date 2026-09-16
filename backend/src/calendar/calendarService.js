const { createEvent } = require('ics')

function generateIcs(event) {
  return new Promise((resolve, reject) => {
    const date = new Date(event.event_date)

    const [startHour, startMinute] =
      event.start_time.split(':').map(Number)

    const [endHour, endMinute] =
      event.end_time.split(':').map(Number)

    const calendarEvent = {
      start: [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        startHour,
        startMinute
      ],

      end: [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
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