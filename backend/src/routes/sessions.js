import { Router } from 'express'
import Session from '../models/Session.js'
import Topic from '../models/Topic.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res) => {
  try {
    const { limit = 20, page = 1, topicId } = req.query
    const filter = { userId: req.user._id, ...(topicId ? { topicId } : {}) }
    const sessions = await Session.find(filter)
      .sort('-startedAt').limit(+limit).skip((+page - 1) * +limit)
    res.json({ sessions })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/start', async (req, res) => {
  try {
    const session = await Session.create({ ...req.body, userId: req.user._id, startedAt: new Date() })
    res.status(201).json({ session })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.patch('/:id/end', async (req, res) => {
  try {
    const { actualDuration, notes, distractions, mood } = req.body
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: 'completed', actualDuration, notes, distractions, mood, endedAt: new Date() },
      { new: true }
    )
    if (!session) return res.status(404).json({ message: 'Session not found' })
    if (session.topicId && actualDuration > 0) {
      const hours = actualDuration / 60
      const topic = await Topic.findById(session.topicId)
      if (topic) {
        if (session.subTopicId && session.mainTopicId) {
          const mt = topic.mainTopics.id(session.mainTopicId)
          if (mt) {
            const st = mt.subTopics.id(session.subTopicId)
            if (st) {
              st.totalHours = (st.totalHours || 0) + hours
              st.lastStudied = new Date()
            }
            mt.lastStudied = new Date()
          }
        } else if (session.mainTopicId) {
          const mt = topic.mainTopics.id(session.mainTopicId)
          if (mt) {
            mt.totalHours = (mt.totalHours || 0) + hours
            mt.lastStudied = new Date()
          }
        } else {
          topic.totalHours = (topic.totalHours || 0) + hours
        }
        topic.lastStudied = new Date()
        await topic.save()
      }
      await User.findByIdAndUpdate(req.user._id, { $inc: { totalStudyHours: hours } })
    }
    res.json({ session })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const [total, weekly, byTopic] = await Promise.all([
      Session.aggregate([
        { $match: { userId, status: 'completed' } },
        { $group: { _id: null, totalMins: { $sum: '$actualDuration' }, count: { $sum: 1 } } },
      ]),
      Session.aggregate([
        { $match: { userId, status: 'completed', startedAt: { $gte: weekAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } }, mins: { $sum: '$actualDuration' } } },
        { $sort: { _id: 1 } },
      ]),
      Session.aggregate([
        { $match: { userId, status: 'completed' } },
        { $group: { _id: '$topicName', totalMins: { $sum: '$actualDuration' }, count: { $sum: 1 } } },
        { $sort: { totalMins: -1 } }, { $limit: 5 },
      ]),
    ])
    res.json({ total: total[0] || { totalMins: 0, count: 0 }, weekly, byTopic })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
