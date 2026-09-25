const rsvpRepository = require('../repositories/rsvpRepository')
const eventRepository = require('../repositories/eventRepository')
const auditRepository = require('../repositories/auditRepository')
const emailService = require('../email/emailService')
const calendarService = require('../calendar/calendarService')
const { canManageEvent } = require('./eventController')

const ALLOWED_STATUSES = ['confirmed', 'maybe', 'declined'] /*TJF*/

/* TJF START */
async function getMyRsvps(req, res, next) {
  try {
    const rsvps = await rsvpRepository.findByUserIdWithEventDetails(req.user.user_id)

    res.status(200).json({
      rsvps
    })
  } catch (error) {
    next(error)
  }
}
/* TJF END */


async function getRsvpsByEvent(req, res, next) {
  try {
    const event =
      await eventRepository.findById(req.params.eventId)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const canManage =
      await canManageEvent(event, req.user)

    if (!canManage) {
      return res.status(403).json({
        message: 'You do not have permission to view these RSVPs'
      })
    }

    const rsvps =
      await rsvpRepository.findByEventId(req.params.eventId)

    res.status(200).json({
      rsvps
    })
  } catch (error) {
    next(error)
  }
}

async function getRsvpByConfirmation(req, res, next) {
  try {
    const { confirmationNumber } = req.params

    if (
      !confirmationNumber ||
      !confirmationNumber.startsWith('INVYTE-')
    ) {
      return res.status(400).json({
        message: 'Invalid confirmation number'
      })
    }

    const rsvp =
      await rsvpRepository.findByConfirmationNumber(
        confirmationNumber
      )

    if (!rsvp) {
      return res.status(404).json({
        message: 'RSVP not found'
      })
    }

    res.status(200).json({
      rsvp
    })
  } catch (error) {
    next(error)
  }
}

async function createRsvp(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.eventId)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    /* TJF START */
    const { name, email, status, meal_preference } = req.body

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' })
    }

    const rsvpStatus = ALLOWED_STATUSES.includes(status) ? status : 'confirmed'

    if (rsvpStatus === 'confirmed') {
      const confirmed = await rsvpRepository.countConfirmedByEventId(event.id)
      const confirmedCount = Number(confirmed.count)

      if (confirmedCount >= event.capacity) {
        return res.status(409).json({
          message: 'Event is at capacity'
        })
      }
    }

    /* TJF END */

    const confirmationNumber =
      `INVYTE-${Date.now()}`

    const rsvpData = {
      event_id: event.id,
      user_id: req.user ? req.user.user_id : null,
      name: req.body.name,
      email: req.body.email,
      status: rsvpStatus, /*TJF*/
      confirmation_number: confirmationNumber,
      meal_preference: req.body.meal_preference
    }

    const [rsvp] = await rsvpRepository.createRsvp(rsvpData)

    const icsContent = await calendarService.generateIcs(event)

    await emailService.sendRsvpConfirmationEmail({
      to: rsvp.email,
      guestName: rsvp.name,
      eventName: event.name,
      eventDate: event.event_date,
      eventTime: event.start_time,
      location: event.location,
      confirmationNumber: rsvp.confirmation_number,
      icsContent
    })

    await auditRepository.createLog({
      user_id: req.user ? req.user.user_id : null,
      event_id: event.id,
      action: 'RSVP_CREATED',
      details: `RSVP created for ${rsvp.email}`
    })

    res.status(201).json({
      rsvp
    })
  } catch (error) {
    next(error)
  }
}

async function updateRsvp(req, res, next) {
  try {
    const existingRsvp = await rsvpRepository.findById(req.params.id)

    if (!existingRsvp) {
      return res.status(404).json({
        message: 'RSVP not found'
      })
    }

    const event = await eventRepository.findById(existingRsvp.event_id)

    const isOwner =
      existingRsvp.user_id === req.user.user_id

    const canManage =
      await canManageEvent(event, req.user)

    if (!isOwner && !canManage) {
      return res.status(403).json({
        message: 'You do not have permission to change this RSVP'
      })
    }

    const changes = {
      name: req.body.name,
      email: req.body.email,
      status: req.body.status,
      meal_preference: req.body.meal_preference
    }

    const [rsvp] = await rsvpRepository.updateRsvp(
      req.params.id,
      changes
    )

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: rsvp.event_id,
      action: 'RSVP_UPDATED',
      details: `RSVP updated for ${rsvp.email}`
    })

    res.status(200).json({
      rsvp
    })
  } catch (error) {
    next(error)
  }
}

async function cancelRsvp(req, res, next) {
  try {
    const existingRsvp = await rsvpRepository.findById(req.params.id)

    if (!existingRsvp) {
      return res.status(404).json({
        message: 'RSVP not found'
      })
    }

    const event = await eventRepository.findById(existingRsvp.event_id)

    const isOwner =
      existingRsvp.user_id === req.user.user_id

    const canManage =
      await canManageEvent(event, req.user)

    if (!isOwner && !canManage) {
      return res.status(403).json({
        message: 'You do not have permission to change this RSVP'
      })
    }

    const [rsvp] = await rsvpRepository.updateRsvp(
      req.params.id,
      {
        status: 'cancelled'
      }
    )

    await auditRepository.createLog({
      user_id: req.user ? req.user.user_id : null,
      event_id: rsvp.event_id,
      action: 'RSVP_CANCELLED',
      details: `RSVP cancelled for ${rsvp.email}`
    })

    res.status(200).json({
      rsvp
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getMyRsvps,
  getRsvpsByEvent,
  getRsvpByConfirmation,
  createRsvp,
  updateRsvp,
  cancelRsvp,
  canManageEvent
}