const { createEvent } = require('ics')

function generateIcs(event) {
  return new Promise((resolve, reject) => {
    const date = new Date(event.event_date)

    const [hour, minute] = event.start_time
      ? event.start_time.split(':').map(Number)
      : [12, 0]

    const calendarEvent = {
      start: [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        hour,
        minute
      ],

      duration: {
        hours: 1
      },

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