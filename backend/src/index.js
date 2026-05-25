import 'dotenv/config'
import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import connectDB from './config/db.js'
import { setupCron } from './utils/cron.js'

import authRoutes from './routes/auth.js'
import topicRoutes from './routes/topics.js'
import sessionRoutes from './routes/sessions.js'
import noteRoutes from './routes/notes.js'
import blockRoutes from './routes/blocks.js'
import planRoutes from './routes/plans.js'
import revisionRoutes from './routes/revisions.js'
import statsRoutes from './routes/stats.js'

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
})

app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(morgan('dev'))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))

app.use((req, _res, next) => { req.io = io; next() })

app.use('/api/auth', authRoutes)
app.use('/api/topics', topicRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/notes', noteRoutes)
app.use('/api/blocks', blockRoutes)
app.use('/api/plans', planRoutes)
app.use('/api/revisions', revisionRoutes)
app.use('/api/stats', statsRoutes)

app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date() }))

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }))
app.use((err, _req, res, _next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ message: err.message || 'Server error' })
})

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  socket.on('join-session', (userId) => socket.join(`user-${userId}`))
  socket.on('session-tick', (data) => socket.to(`user-${data.userId}`).emit('session-update', data))
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id))
})

const PORT = process.env.PORT || 5000
connectDB().then(() => {
  httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  setupCron()
})
