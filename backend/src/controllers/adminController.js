const bcrypt = require('bcrypt')

const auditRepository = require('../repositories/auditRepository')
const userRepository = require('../repositories/userRepository')
const eventRepository = require('../repositories/eventRepository')

async function createUser(req, res, next) {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      role,
      rank,
      duty_title,
      phone
    } = req.body

    const existingUser = await userRepository.findByEmail(email)

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists'
      })
    }

    const allowedRoles = ['user', 'host', 'admin']

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: 'Invalid role'
      })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const [user] = await userRepository.createUser({
      first_name,
      last_name,
      email,
      password_hash,
      role,
      rank,
      duty_title,
      phone
    })

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: null,
      action: 'USER_CREATED',
      details: `Created user ${user.email}`
    })

    res.status(201).json({
      user
    })
  } catch (error) {
    next(error)
  }
}

async function updateUser(req, res, next) {
  try {
    const existingUser = await userRepository.findById(req.params.id)

    if (!existingUser) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const allowedRoles = ['user', 'host', 'admin']

    if (
      req.body.role &&
      !allowedRoles.includes(req.body.role)
    ) {
      return res.status(400).json({
        message: 'Invalid role'
      })
    }

    const changes = {
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      role: req.body.role,
      rank: req.body.rank,
      duty_title: req.body.duty_title,
      phone: req.body.phone
    }

    const [user] = await userRepository.updateUser(
      req.params.id,
      changes
    )

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: null,
      action: 'USER_UPDATED',
      details: `Updated user ${user.email}`
    })

    res.status(200).json({
      user
    })
  } catch (error) {
    next(error)
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const logs = await auditRepository.findAll()

    res.status(200).json({
      logs
    })
  } catch (error) {
    next(error)
  }
}

async function getAuditLogsByEvent(req, res, next) {
  try {
    const logs = await auditRepository.findByEventId(
      req.params.eventId
    )

    res.status(200).json({
      logs
    })
  } catch (error) {
    next(error)
  }
}

async function getAuditLogsByUser(req, res, next) {
  try {
    const logs = await auditRepository.findByUserId(
      req.params.userId
    )

    res.status(200).json({
      logs
    })
  } catch (error) {
    next(error)
  }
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

async function getEventById(req, res, next) {
  try {
    const event = await eventRepository.findById(
      req.params.id
    )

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

async function createEvent(req, res, next) {
  try {
    const {
      host_id,
      name,
      description,
      event_date,
      start_time,
      end_time,
      location,
      capacity,
      share_code,
      theme
    } = req.body

    if (
      !host_id ||
      !name ||
      !event_date ||
      !capacity ||
      !share_code
    ) {
      return res.status(400).json({
        message:
          'host_id, name, event_date, capacity, and share_code are required'
      })
    }

    const [event] = await eventRepository.createEvent({
      host_id,
      name,
      description,
      event_date,
      start_time,
      end_time,
      location,
      capacity,
      share_code,
      theme
    })

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: event.id,
      action: 'ADMIN_EVENT_CREATED',
      details: `Admin created event ${event.name}`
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
    const existingEvent = await eventRepository.findById(
      req.params.id
    )

    if (!existingEvent) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    const changes = {
      host_id: req.body.host_id,
      name: req.body.name,
      description: req.body.description,
      event_date: req.body.event_date,
      start_time: req.body.start_time,
      end_time: req.body.end_time,
      location: req.body.location,
      capacity: req.body.capacity,
      share_code: req.body.share_code,
      theme: req.body.theme
    }

    const [event] = await eventRepository.updateEvent(
      req.params.id,
      changes
    )

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: event.id,
      action: 'ADMIN_EVENT_UPDATED',
      details: `Admin updated event ${event.name}`
    })

    res.status(200).json({
      event
    })
  } catch (error) {
    next(error)
  }
}

async function deleteEvent(req, res, next) {
  try {
    const event = await eventRepository.findById(
      req.params.id
    )

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      })
    }

    await eventRepository.deleteEvent(req.params.id)

    res.status(200).json({
      message: 'Event deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function updateUserPassword(req, res, next) {
  try {
    const { password } = req.body
    const userId = req.params.id

    if (!password) {
      return res.status(400).json({
        message: 'Password is required'
      })
    }

    const user = await userRepository.findById(userId)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const password_hash = await bcrypt.hash(password, 10)

    await userRepository.updatePassword(
      userId,
      password_hash
    )

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: null,
      action: 'USER_PASSWORD_UPDATED',
      details: `Admin updated password for ${user.email}`
    })

    res.status(200).json({
      message: 'User password updated successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function updateUserDutyTitle(req, res, next) {
  try {
    const { duty_title } = req.body
    const userId = req.params.id

    if (!duty_title) {
      return res.status(400).json({
        message: 'Duty title is required'
      })
    }

    const existingUser = await userRepository.findById(userId)

    if (!existingUser) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const [user] = await userRepository.updateUser(userId, {
      duty_title
    })

    await auditRepository.createLog({
      user_id: req.user.user_id,
      event_id: null,
      action: 'USER_DUTY_TITLE_UPDATED',
      details: `Admin updated duty title for ${user.email}`
    })

    res.status(200).json({
      message: 'Duty title updated successfully',
      user
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  createUser,
  updateUser,
  getAuditLogs,
  getAuditLogsByEvent,
  getAuditLogsByUser,
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  updateUserPassword,
  updateUserDutyTitle
}