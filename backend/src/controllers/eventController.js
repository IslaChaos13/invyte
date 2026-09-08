const eventRepository = require('../repositories/eventRepository')
const auditRepository = require('../repositories/auditRepository')
const rsvpRepository = require('../repositories/rsvpRepository')
const emailService = require('../email/emailService')

async function getAllEvents(req, res, next) {
  try {
    const events = await eventRepository.findAll()

    res.status(200).json({
      events
    })
  } catch (error) {
    next(error)
  }
}

async function getEventById(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    res.status(200).json({
      event
    })
  } catch (error) {
    next(error)
  }
}

async function getMyEvents(req, res, next) {
  try {
    const events = await eventRepository.findByHostId(
      req.user.user_id
    )

    res.status(200).json({
      events
    })
  } catch (error) {
    next(error)
  }
}

async function createEvent(req, res, next) {
  try {
    const eventData = {
      host_id: req.user.user_id,
      name: req.body.name,
      description: req.body.description,
      event_date: req.body.event_date,
      start_time: req.body.start_time,
      location: req.body.location,
      capacity: req.body.capacity,
      share_code: req.body.share_code
    }

    const [event] = await eventRepository.createEvent(eventData)

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: event.id,
      action: 'EVENT_CREATED',
      details: `Created event ${event.name}`
    })

    res.status(201).json({
      event
    })
  } catch (error) {
    next(error)
  }
}

async function updateEvent(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (
      event.host_id !== req.user.user_id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'You do not have permission to update this event'
      })
    }

    const changes = {
      name: req.body.name,
      description: req.body.description,
      event_date: req.body.event_date,
      start_time: req.body.start_time,
      location: req.body.location,
      capacity: req.body.capacity,
      share_code: req.body.share_code
    }

    const [updatedEvent] = await eventRepository.updateEvent(
      req.params.id,
      changes
    )

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: updatedEvent.id,
      action: 'EVENT_UPDATED',
      details: `Updated event ${updatedEvent.name}`
    })

    res.status(200).json({
      event: updatedEvent
    })
  } catch (error) {
    next(error)
  }
}

async function deleteEvent(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (
      event.host_id !== req.user.user_id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'You do not have permission to delete this event'
      })
    }

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: event.id,
      action: 'EVENT_DELETED',
      details: `Deleted event ${event.name}`
    })

    await eventRepository.deleteEvent(req.params.id)

    res.status(200).json({
      message: 'Event deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function getEventSummary(req, res, next) {
  try {
    const event = await eventRepository.findById(
      req.params.id
    )

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (
      event.host_id !== req.user.user_id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'You do not have permission to view this event summary'
      })
    }

    const summary =
      await rsvpRepository.getSummaryByEventId(
        event.id
      )

    const confirmed = Number(summary.confirmed)
    const total = Number(summary.total)
    const cancelled = Number(summary.cancelled)
    const declined = Number(summary.declined)

    const remainingCapacity =
      event.capacity - confirmed

    res.status(200).json({
      event: {
        id: event.id,
        name: event.name,
        event_date: event.event_date,
        capacity: event.capacity
      },
      rsvp_summary: {
        total,
        confirmed,
        cancelled,
        declined,
        remaining_capacity: remainingCapacity
      }
    })
  } catch (error) {
    next(error)
  }
}

async function sendInvite(req, res, next) {
  try {
    const event = await eventRepository.findById(
      req.params.id
    )

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (
      event.host_id !== req.user.user_id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'You do not have permission to invite people to this event'
      })
    }

    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      })
    }

    const inviteLink =
      `${process.env.FRONTEND_URL}/invite/${event.share_code}`

    await emailService.sendInviteEmail({
      to: email,
      eventName: event.name,
      inviteLink
    })

    res.status(200).json({
      message: 'Invitation email sent'
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getAllEvents,
  getEventById,
  getMyEvents,
  sendInvite,
  getEventSummary,
  createEvent,
  updateEvent,
  deleteEvent
}