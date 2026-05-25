import { Router } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = Router()

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' })

const signRefresh = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' })

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields required' })
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' })
    const user = await User.create({ name, email, password })
    const token = signToken(user._id)
    const refreshToken = signRefresh(user._id)
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    res.status(201).json({ token, refreshToken, user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' })
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' })
    const token = signToken(user._id)
    const refreshToken = signRefresh(user._id)
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    res.json({ token, refreshToken, user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json({ user: req.user }))

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body
    if (!token) return res.status(401).json({ message: 'Refresh token required' })
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(decoded.id).select('+refreshToken')
    if (!user || user.refreshToken !== token)
      return res.status(401).json({ message: 'Invalid refresh token' })
    const newToken = signToken(user._id)
    const newRefresh = signRefresh(user._id)
    user.refreshToken = newRefresh
    await user.save({ validateBeforeSave: false })
    res.json({ token: newToken, refreshToken: newRefresh })
  } catch {
    res.status(401).json({ message: 'Invalid refresh token' })
  }
})

// POST /api/auth/logout
router.post('/logout', protect, async (req, res) => {
  req.user.refreshToken = undefined
  await req.user.save({ validateBeforeSave: false })
  res.json({ message: 'Logged out' })
})

// PATCH /api/auth/settings
router.patch('/settings', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { settings: { ...req.user.settings.toObject(), ...req.body } } },
      { new: true }
    )
    res.json({ user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
