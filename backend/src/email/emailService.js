require('dotenv').config({path: 'backend/.env'})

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
  inviteLink
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `You're invited to ${eventName}`,
    text: `
You're invited to ${eventName}.

View your invitation here:
${inviteLink}
    `
  })
}

async function sendRsvpConfirmationEmail({
  to,
  guestName,
  eventName,
  eventDate,
  eventTime,
  location,
  confirmationNumber
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: `RSVP Confirmed - ${eventName}`,
    text: `
Hello ${guestName},

Your RSVP for ${eventName} has been confirmed.

Event: ${eventName}
Date: ${eventDate}
Time: ${eventTime || 'TBD'}
Location: ${location || 'TBD'}

Confirmation Number:
${confirmationNumber}

Please keep your confirmation number for your records.

Thank you,
Invyte
    `
  })
}

module.exports = {
  sendInviteEmail,
  sendRsvpConfirmationEmail
}