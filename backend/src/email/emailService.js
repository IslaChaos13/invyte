require('dotenv').config({ path: 'backend/.env' })

const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
})


async function sendInviteEmail({
  to,
  eventName,
  eventDate,
  eventTime,
  location,
  inviteLink,
  hostRank,
  hostFirstName,
  hostLastName,
  hostEmail
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `You're invited to ${eventName}`,
    text: `
Dear Guest,

${hostRank} ${hostFirstName} ${hostLastName} cordially invites you to
${eventName} on ${formatEventDate(eventDate)} at ${formatEventTime(eventTime)} at ${location}.

View your invitation here:

${inviteLink}

If you have any questions or concerns, please contact the
host:

${hostFirstName} ${hostLastName}, ${hostEmail}

Very respectfully,

The Invyte Team
    `
  })
}

function formatEventDate(eventDate) {
  if (!eventDate) return 'TBD'

  const dateString =
    typeof eventDate === 'string'
      ? eventDate.slice(0, 10)
      : eventDate.toISOString().slice(0, 10)

  const [year, month, day] = dateString.split('-').map(Number)

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const weekdays = [
    'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
  ]

  const weekday = weekdays[
    new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  ]

  return `${weekday} ${months[month - 1]} ${day} ${year}`
}

function formatEventTime(eventTime) {
  if (!eventTime) return 'TBD'

  return eventTime.slice(0, 5)
}

async function sendRsvpConfirmationEmail({
  to,
  guestName,
  eventName,
  eventDate,
  eventTime,
  location,
  confirmationNumber,
  icsContent
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `RSVP Confirmed - ${eventName}`,
    text: `
Hello ${guestName},

Your RSVP for ${eventName} has been confirmed.

Event: ${eventName}
Date: ${formatEventDate(eventDate)}
Time: ${formatEventTime(eventTime)}
Location: ${location || 'TBD'}

Confirmation Number:
${confirmationNumber}

Please keep your confirmation number for your records.

Thank you,
Invyte
    `,

    attachments: [
      {
        filename: 'event.ics',
        content: icsContent,
        contentType: 'text/calendar'
      }
    ]
  })
}


async function sendRsvpCancellationEmail({
  to,
  eventName,
  eventDate,
  eventTime,
  location,
  confirmationNumber
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `RSVP Cancelled - ${eventName}`,
    text: `
Greetings.

Your RSVP for ${eventName} has been cancelled. We're sorry
you won't be able to join us.

If your plans change, please submit a new RSVP.

Event: ${eventName}

Date: ${formatEventDate(eventDate)}
Time: ${formatEventTime(eventTime) || 'TBD'}

Location: ${location || 'TBD'}

Confirmation Number:

${confirmationNumber}

Thank you,

Invyte
    `
  })
}


async function sendPasswordResetEmail({
  to,
  resetLink
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: 'Reset your Invyte password',
    text: `
Greetings,

You requested a password reset for your Invyte account.

Reset your password here:

${resetLink}

This link will expire in 30 minutes.

If you did not request this reset, you can ignore this
email.

The Invyte Team
    `
  })
}

async function sendEventCancellationEmail({
  to,
  guestName,
  eventName,
  eventDate,
  eventTime,
  location
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `Event Cancelled - ${eventName}`,
    text: `
Hello ${guestName},

We regret to inform you that ${eventName} has been cancelled.

Event: ${eventName}
Date: ${formatEventDate(eventDate)}
Time: ${formatEventTime(eventTime)}
Location: ${location || 'TBD'}

No further action is required.


Thank you,

Invyte
    `
  })
}


module.exports = {
  sendInviteEmail,
  sendRsvpConfirmationEmail,
  sendRsvpCancellationEmail,
  sendPasswordResetEmail,
  sendEventCancellationEmail
}