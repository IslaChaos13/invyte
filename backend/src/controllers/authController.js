const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userRepository = require('../repositories/userRepository')
const crypto = require('crypto')
const emailService = require('../email/emailService')

async function register(req, res, next) {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      rank,
      phone,
      duty_title /*TJF*/
    } = req.body

    const existingUser = await userRepository.findByEmail(email)

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists'
      })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const [user] = await userRepository.createUser({
      first_name,
      last_name,
      email,
      password_hash,
      role: 'user',
      rank,
      phone, 
      duty_title,
    })

    res.status(201).json({
      user
    })
  } catch (error) {
    next(error)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body

    const user = await userRepository.findByEmail(email)

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    )
    

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        user_id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '24h'
      }
    )

    res
      .cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax'
      })
      .status(200)
      .json({
        message: 'Login successful',
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          role: user.role,
          rank: user.rank,
          phone: user.phone,
          duty_title: user.duty_title /*TJF*/
        }
      })
  } catch (error) {
    next(error)
  }
}

async function me(req, res, next) {
  try {
    const user = await userRepository.findById(
      req.user.user_id
    )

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

function logout(req, res) {
  res
    .clearCookie('token')
    .status(200)
    .json({
      message: 'Logout successful'
    })
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body
    console.log('[forgotPassword] request received for:', email)

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      })
    }

    const user = await userRepository.findByEmail(email)
    console.log('[forgotPassword] user found:', !!user)

    // Don't reveal whether an account exists
    if (!user) {
      return res.status(200).json({
        message: 'If an account exists, a password reset email has been sent'
      })
    }

    const resetToken = crypto.randomUUID()

    const expires = new Date(
      Date.now() + 30 * 60 * 1000
    )

    await userRepository.setPasswordResetToken(
      user.id,
      resetToken,
      expires
    )

    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`

    const info = await emailService.sendPasswordResetEmail({
      to: user.email,
      resetLink
    })
    console.log('[forgotPassword] email sent to:', user.email, 'response:', info.response)

    res.status(200).json({
      message: 'If an account exists, a password reset email has been sent'
    })
  } catch (error) {
    console.error('[forgotPassword] failed:', error)
    next(error)
  }
}

async function resetPassword(req, res, next) {
  try {
    const {
      token,
      password
    } = req.body

    if (!token || !password) {
      return res.status(400).json({
        message: 'Token and password are required'
      })
    }

    const user =
      await userRepository.findByPasswordResetToken(token)

    if (!user) {
      return res.status(400).json({
        message: 'Reset link is invalid or expired'
      })
    }

    const password_hash =
      await bcrypt.hash(password, 10)

    await userRepository.updatePassword(
      user.id,
      password_hash
    )

    await userRepository.clearPasswordResetToken(
      user.id
    )

    res.status(200).json({
      message: 'Password reset successfully'
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword
}