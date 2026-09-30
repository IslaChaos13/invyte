const eventRepository = require('../repositories/eventRepository')
const auditRepository = require('../repositories/auditRepository')
const rsvpRepository = require('../repositories/rsvpRepository')
const emailService = require('../email/emailService')
const calendarService = require('../calendar/calendarService')
const cohostRepository = require('../repositories/cohostRepository')
const userRepository = require('../repositories/userRepository')
const crypto = require('crypto')

async function canManageEvent(event, user) {
  if (user.role === 'admin') {
    return true
  }

  if (event.host_id === user.user_id) {
    return true
  }

  const cohost = await cohostRepository.isCohost(
    event.id,
    user.user_id
  )

  return !!cohost
}

function isValidTimeZone(timezone) {
  try {
    Intl.DateTimeFormat('en-US', {
      timeZone: timezone
    })

    return true
  } catch {
    return false
  }
}

function isValidDateRange(startDate, endDate) {
  if (!endDate) return true

  return endDate >= startDate
}

// Empty strings from form inputs are stored as null; undefined passes
// through so partial updates leave the column alone.
function blankToNull(value) {
  if (typeof value === 'string' && value.trim() === '') {
    return null
  }

  return value
}

function trimIfString(value) {
  return typeof value === 'string' ? value.trim() : value
}

const REQUIRED_EVENT_FIELDS = {
  name: 'Event title',
  event_date: 'Date',
  start_time: 'Start time',
  location: 'Location',
  capacity: 'Capacity'
}

// Returns an error message, or null when the fields are valid. With
// `partial`, only fields present in the body are checked (for updates).
function validateEventFields(body, { partial = false } = {}) {
  const missingFields = Object.keys(REQUIRED_EVENT_FIELDS)
    .filter((field) => !partial || body[field] !== undefined)
    .filter((field) => blankToNull(body[field]) == null)
    .map((field) => REQUIRED_EVENT_FIELDS[field])

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(', ')}`
  }

  if (body.capacity !== undefined) {
    const capacity = Number(body.capacity)

    if (!Number.isInteger(capacity) || capacity < 1) {
      return 'Capacity must be a whole number of at least 1'
    }
  }

  return null
}

// event_date comes back from pg as a Date at local midnight. Events with no
// end time are treated as ending at the end of their day.
function getEventEnd(event) {
  const end = new Date(event.event_date)
  const [hours, minutes, seconds = 0] = (event.end_time || '23:59:59')
    .split(':')
    .map(Number)

  end.setHours(hours, minutes, seconds, 0)

  return end
}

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

async function attachHostInfo(event) {
  const hostUser = await userRepository.findById(event.host_id)
  const cohosts = await cohostRepository.findByEventId(event.id)

  const host = hostUser && {
    id: hostUser.id,
    first_name: hostUser.first_name,
    last_name: hostUser.last_name,
    rank: hostUser.rank,
    duty_title: hostUser.duty_title
  }

  return {
    ...event,
    host,
    cohosts: cohosts.map((cohost) => ({
      id: cohost.id,
      first_name: cohost.first_name,
      last_name: cohost.last_name,
      duty_title: cohost.duty_title
    }))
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
      event: await attachHostInfo(event)
    })
  } catch (error) {
    next(error)
  }
}

async function getMyEvents(req, res, next) {
  try {
    const hostedEvents =
      await eventRepository.findByHostId(req.user.user_id)

    const cohostedEvents =
      await eventRepository.findByCohostId(req.user.user_id)

    const hostedWithHostInfo = await Promise.all(
      hostedEvents.map(async (event) => ({
        ...(await attachHostInfo(event)),
        is_cohost: false
      }))
    )

    const cohostedWithHostInfo = await Promise.all(
      cohostedEvents.map(async (event) => ({
        ...(await attachHostInfo(event)),
        is_cohost: true
      }))
    )

    const events = [
      ...hostedWithHostInfo,
      ...cohostedWithHostInfo
    ]

    res.status(200).json({
      events
    })
  } catch (error) {
    next(error)
  }
}

async function getEventByShareCode(req, res, next) {
  try {
    const { shareCode } = req.params

    const event =
      await eventRepository.findByShareCode(shareCode)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const eventEnd = getEventEnd(event)

    const now = new Date()

    if (now > eventEnd) {
      return res.status(410).json({
        message: 'This invitation has expired'
      })
    }

    res.status(200).json({
      event
    })
  } catch (error) {
    next(error)
  }
}

async function regenerateShareCode(req, res, next) {
  try {
    const event =
      await eventRepository.findById(req.params.id)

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
        message: 'Only the primary host or admin can regenerate this link'
      })
    }

    const newShareCode = crypto.randomUUID()

    const [updatedEvent] =
      await eventRepository.updateEvent(
        event.id,
        {
          share_code: newShareCode
        }
      )

    res.status(200).json({
      message: 'Share link regenerated successfully',
      share_code: updatedEvent.share_code
    })
  } catch (error) {
    next(error)
  }
}

async function createEvent(req, res, next) {
  try {
    const { invitees = [] } = req.body

    if (!Array.isArray(invitees)) {
      return res.status(400).json({
        message: 'Invitees must be an array'
      })
    }

const validationError = validateEventFields(req.body)

    if (validationError) {
      return res.status(400).json({
        message: validationError
    })
  }

    if (!isValidDateRange(
      req.body.event_date,
      req.body.end_date
)) 

{
  return res.status(400).json({
    message: 'End date cannot be before start date'
  })
}

if (!req.body.timezone || !isValidTimeZone(req.body.timezone)) {
  return res.status(400).json({
    message: 'A valid timezone is required'
  })
}

    const shareCode = crypto.randomUUID()
    const hasMeals = req.body.has_meals === true

    const eventData = {
      host_id: req.user.user_id,
      name: trimIfString(req.body.name),
      description: blankToNull(req.body.description),
      event_date: req.body.event_date,
      end_date: blankToNull(req.body.end_date),
      start_time: req.body.start_time,
      end_time: blankToNull(req.body.end_time),
      timezone: req.body.timezone,
      location: trimIfString(req.body.location),
      capacity: Number(req.body.capacity),
      theme: blankToNull(req.body.theme),
      type: blankToNull(req.body.type),
      attire: blankToNull(req.body.attire),
      has_meals: hasMeals,
      meals: hasMeals && Array.isArray(req.body.meals)
        ? req.body.meals
        : [],
      share_code: shareCode
    }

    const [event] =
      await eventRepository.createEvent(eventData)

    const inviteLink =
      `${process.env.FRONTEND_URL}/invite/${event.share_code}`

    const host = await userRepository.findById(req.user.user_id)

    const failedInvites = []

    for (const email of invitees) {
      try {
        await emailService.sendInviteEmail({
        to: email,
        eventName: event.name,
        eventDate: event.event_date,
        eventTime: event.start_time,
        location: event.location,
        inviteLink,
        hostRank: host.rank,
        hostFirstName: host.first_name,
        hostLastName: host.last_name,
        hostEmail: host.email
})
      } catch (error) {
        console.error(
          `Failed to send invitation to ${email}:`,
          error.message
        )

        failedInvites.push(email)
      }
    }

    res.status(201).json({
      message: 'Event created successfully',
      event,
      invitations: {
        requested: invitees.length,
        sent: invitees.length - failedInvites.length,
        failed: failedInvites
      }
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

    const allowed = await canManageEvent(
      event,
      req.user
    )

    if (!allowed) {
      return res.status(403).json({
        message: 'You do not have permission to update this event'
      })
    }

    const validationError = validateEventFields(req.body, { partial: true })

    if (validationError) {
      return res.status(400).json({
        message: validationError
      })
    }

    // Fields left out of the request stay undefined, which Knex skips,
    // so they keep their current values.
    const hasMeals =
      typeof req.body.has_meals === 'boolean' ? req.body.has_meals : undefined

const changes = {
  name: trimIfString(req.body.name),
  description: blankToNull(req.body.description),
  event_date: req.body.event_date,
  start_time: req.body.start_time,
  end_time: blankToNull(req.body.end_time),
  location: trimIfString(req.body.location),
  capacity: req.body.capacity === undefined ? undefined : Number(req.body.capacity),
  theme: blankToNull(req.body.theme),
  type: blankToNull(req.body.type),
  attire: blankToNull(req.body.attire),
  has_meals: hasMeals,
  meals: hasMeals === false
    ? []
    : Array.isArray(req.body.meals) ? req.body.meals : undefined
}
    const [updatedEvent] =
      await eventRepository.updateEvent(
        req.params.id,
        changes
      )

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
        message: 'Only the primary host or admin can delete this event'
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
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const allowed = await canManageEvent(
      event,
      req.user
    )

    if (!allowed) {
      return res.status(403).json({
        message: 'You do not have permission to view this event summary'
      })
    }

    const summary =
      await rsvpRepository.getSummaryByEventId(event.id)

    res.status(200).json({
      event: {
        id: event.id,
        name: event.name,
        event_date: event.event_date,
        capacity: event.capacity
      },
      rsvp_summary: {
        total: Number(summary.total),
        confirmed: Number(summary.confirmed),
        cancelled: Number(summary.cancelled),
        declined: Number(summary.declined),
        remaining_capacity:
          event.capacity - Number(summary.confirmed)
      }
    })
  } catch (error) {
    next(error)
  }
}

async function sendInvite(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const allowed = await canManageEvent(
      event,
      req.user
    )

    if (!allowed) {
      return res.status(403).json({
        message: 'You do not have permission to send invites for this event'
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

    const host = await userRepository.findById(event.host_id)

    await emailService.sendInviteEmail({
      to: email,
      eventName: event.name,
      eventDate: event.event_date,
      eventTime: event.start_time,
      location: event.location,
      inviteLink,
      hostRank: host.rank,
      hostFirstName: host.first_name,
      hostLastName: host.last_name,
      hostEmail: host.email
    })

    res.status(200).json({
      message: 'Invitation email sent'
    })
  } catch (error) {
    next(error)
  }
}

async function downloadCalendarFile(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const icsFile = await calendarService.generateIcs(event)

    res.setHeader(
      'Content-Type',
      'text/calendar; charset=utf-8'
    )

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="invyte-event-${event.id}.ics"`
    )

    res.status(200).send(icsFile)
  } catch (error) {
    next(error)
  }
}

async function addCohost(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (event.host_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only the event host or an admin can add cohosts'
      })
    }

    const { user_id } = req.body

    const user = await userRepository.findById(user_id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (user.role !== 'host') {
      return res.status(400).json({
        message: 'Only users with the host role can be added as cohosts'
      })
    }

    if (Number(user_id) === event.host_id) {
      return res.status(400).json({
        message: 'Primary host cannot also be a cohost'
      })
    }

    const existingCohost =
      await cohostRepository.findByEventAndUser(
        event.id,
        user_id
      )

    if (existingCohost) {
      return res.status(409).json({
        message: 'User is already a cohost'
      })
    }

    const [cohost] = await cohostRepository.addCohost(
      event.id,
      user_id
    )

    res.status(201).json({
      message: 'Cohost added successfully',
      cohost
    })
  } catch (error) {
    next(error)
  }
}

async function getCohosts(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const cohosts =
      await cohostRepository.findByEventId(event.id)

    res.status(200).json({
      cohosts
    })
  } catch (error) {
    next(error)
  }
}

async function removeCohost(req, res, next) {
  try {
    const event = await eventRepository.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    if (event.host_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only the event host or an admin can remove cohosts'
      })
    }

    const deleted = await cohostRepository.removeCohost(
      event.id,
      req.params.userId
    )

    if (!deleted) {
      return res.status(404).json({
        message: 'Cohost not found'
      })
    }

    res.status(200).json({
      message: 'Cohost removed successfully'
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
  deleteEvent,
  downloadCalendarFile,
  addCohost,
  getCohosts,
  removeCohost,
  canManageEvent,
  getEventByShareCode,
  regenerateShareCode
}