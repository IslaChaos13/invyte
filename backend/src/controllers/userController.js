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
      phone: req.body.phone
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

async function createUser(req, res, next) {
  try {
    const {
      first_name,
      last_name,
      rank,
      phone,
      email,
      password,
      role
    } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    const password_hash = await bcrypt.hash(password, 10)
/* TJF  */
    const user = await userRepository.createUser({
      first_name,
      last_name,
      rank,
      phone,
      email,
      password_hash,
      role
    })

    const { password_hash: _, ...safeUser } = user

    res.status(201).json({
      user: safeUser
    })
  } catch (error) {
    next(error)
  }
}
/* TJF */
module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  setPassword,
  changePassword,
  deleteUser,
  createUser
}