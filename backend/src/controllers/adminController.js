const bcrypt = require('bcrypt')

const auditRepository = require('../repositories/auditRepository')
const userRepository = require('../repositories/userRepository')

async function createUser(req, res, next) {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      role,
      rank,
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

module.exports = {
  createUser,
  updateUser,
  getAuditLogs,
  getAuditLogsByEvent,
  getAuditLogsByUser
}