const bcrypt = require('bcrypt')
const userRepository = require('../repositories/userRepository')

async function getAllUsers(req, res, next) {
  try {
    const users = await userRepository.findAll()

    res.status(200).json({
      users
    })
  } catch (error) {
    next(error)
  }
}

async function searchHosts(req, res, next) {
  try {
    const users = await userRepository.searchHosts(req.query.search)

    res.status(200).json({
      users
    })
  } catch (error) {
    next(error)
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await userRepository.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const {
      password_hash,
      ...safeUser
    } = user

    res.status(200).json({
      user: safeUser
    })
  } catch (error) {
    next(error)
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = Number(req.params.id)

    if (
      req.user.user_id !== userId &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'You do not have permission to update this user'
      })
    }

    const changes = {
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      rank: req.body.rank,
      phone: req.body.phone,
      duty_title: req.body.duty_title /* TJF */
    }

    const [user] = await userRepository.updateUser(
      userId,
      changes
    )

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      user
    })
  } catch (error) {
    next(error)
  }
}

async function becomeHost(req, res, next) {
  try {
    const userId = req.user.user_id

    const existingUser = await userRepository.findById(userId)

    if (!existingUser) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (existingUser.role === 'admin') {
      return res.status(400).json({
        message: 'Admin accounts cannot be changed to host'
      })
    }

    if (existingUser.role === 'host') {
      return res.status(400).json({
        message: 'User is already a host'
      })
    }

    const [user] = await userRepository.updateUser(userId, {
      role: 'host'
    })

    res.status(200).json({
      message: 'Account upgraded to host',
      user
    })
  } catch (error) {
    next(error)
  }
}

async function setPassword(req, res, next) {
  try {
    const { password } = req.body

    if (!password) {
      return res.status(400).json({
        message: 'Password is required'
      })
    }

    const password_hash = await bcrypt.hash(
      password,
      10
    )

    await userRepository.updatePassword(
      req.user.user_id,
      password_hash
    )

    res.status(200).json({
      message: 'Password saved successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function changePassword(req, res, next) {
  try {
    const {
      current_password,
      new_password
    } = req.body

    if (!current_password || !new_password) {
      return res.status(400).json({
        message: 'Current password and new password are required'
      })
    }

    const user = await userRepository.findById(
      req.user.user_id
    )

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const passwordMatches = await bcrypt.compare(
      current_password,
      user.password_hash
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Current password is incorrect'
      })
    }

    const password_hash = await bcrypt.hash(
      new_password,
      10
    )

    await userRepository.updatePassword(
      user.id,
      password_hash
    )

    res.status(200).json({
      message: 'Password updated successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function deleteUser(req, res, next) {
  try {
    const deleted = await userRepository.deleteUser(
      req.params.id
    )

    if (!deleted) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      message: 'User deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

async function updateDutyTitle(req, res, next) {
  try {
    const userId = req.user.user_id
    const { duty_title } = req.body

    if (!duty_title) {
      return res.status(400).json({
        message: 'Duty title is required'
      })
    }

    const [user] = await userRepository.updateUser(userId, {
      duty_title
    })

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      message: 'Duty title updated successfully',
      user
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getAllUsers,
  searchHosts,
  getUserById,
  updateUser,
  updateDutyTitle,
  setPassword,
  changePassword,
  deleteUser,
  becomeHost
}