import { Router } from 'express'
import Session from '../models/Session.js'
import Topic from '../models/Topic.js'
import { Revision } from '../models/index.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user._id
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [topics, todaySessions, dueRevisions, weeklyMins] = await Promise.all([
      Topic.find({ userId, isArchived: false }).sort('-totalHours').limit(6),
      Session.aggregate([
        { $match: { userId, status: 'completed', startedAt: { $gte: today } } },
        { $group: { _id: null, totalMins: { $sum: '$actualDuration' }, count: { $sum: 1 } } },
      ]),
      Revision.countDocuments({ userId, dueDate: { $lte: new Date() }, status: { $ne: 'completed' } }),
      Session.aggregate([
        { $match: { userId, status: 'completed', startedAt: { $gte: weekAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } }, mins: { $sum: '$actualDuration' } } },
        { $sort: { _id: 1 } },
      ]),
    ])

    res.json({
      topics,
      todayStudyMins: todaySessions[0]?.totalMins || 0,
      todaySessions: todaySessions[0]?.count || 0,
      dueRevisions,
      weeklyMins,
      totalHours: req.user.totalStudyHours,
      streak: req.user.streak,
    })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/heatmap', async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear()
    const start = new Date(`${year}-01-01`)
    const end = new Date(`${year}-12-31`)
    const data = await Session.aggregate([
      { $match: { userId: req.user._id, status: 'completed', startedAt: { $gte: start, $lte: end } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } }, mins: { $sum: '$actualDuration' } } },
    ])
    res.json({ heatmap: data })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
