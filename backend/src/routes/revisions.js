import { Router } from 'express'
import { Revision } from '../models/index.js'
import Topic from '../models/Topic.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

const sm2 = (quality, repetitions, easeFactor = 2.5, interval = 1) => {
  if (quality < 3) return { repetitions: 0, easeFactor, interval: 1, nextDate: new Date(Date.now() + 86400000) }
  const newEF = Math.max(1.3, easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  let newInterval
  if (repetitions === 0) newInterval = 1
  else if (repetitions === 1) newInterval = 6
  else newInterval = Math.round(interval * newEF)
  return {
    repetitions: repetitions + 1,
    easeFactor: newEF,
    interval: newInterval,
    nextDate: new Date(Date.now() + newInterval * 86400000),
  }
}

router.get('/due', async (req, res) => {
  try {
    const revisions = await Revision.find({
      userId: req.user._id,
      dueDate: { $lte: new Date() },
      status: { $ne: 'completed' },
    }).populate('topicId', 'name color icon')
    res.json({ revisions })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/', async (req, res) => {
  try {
    const revisions = await Revision.find({ userId: req.user._id })
      .populate('topicId', 'name color icon').sort('dueDate')
    res.json({ revisions })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/:topicId/schedule', async (req, res) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.topicId, userId: req.user._id })
    if (!topic) return res.status(404).json({ message: 'Topic not found' })
    const existing = await Revision.findOne({
      topicId: topic._id, userId: req.user._id, status: { $ne: 'completed' },
    })
    if (existing) return res.json({ revision: existing })
    const revision = await Revision.create({
      userId: req.user._id, topicId: topic._id,
      topicName: topic.name, dueDate: new Date(), status: 'due',
    })
    res.status(201).json({ revision })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.patch('/:id/complete', async (req, res) => {
  try {
    const { quality } = req.body
    const revision = await Revision.findOne({ _id: req.params.id, userId: req.user._id })
    if (!revision) return res.status(404).json({ message: 'Not found' })
    const result = sm2(quality, revision.repetitions, revision.easeFactor, revision.intervalDays)
    revision.repetitions = result.repetitions
    revision.easeFactor = result.easeFactor
    revision.intervalDays = result.interval
    revision.dueDate = result.nextDate
    revision.status = 'upcoming'
    revision.lastQuality = quality
    await revision.save()
    await Topic.findByIdAndUpdate(revision.topicId, {
      $inc: { revisionCount: 1 }, nextRevision: result.nextDate,
    })
    res.json({ revision })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
