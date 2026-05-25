import { Router } from 'express'
import { StudyPlan } from '../models/index.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res) => {
  try {
    const plans = await StudyPlan.find({ userId: req.user._id }).populate('topicIds', 'name color icon')
    res.json({ plans })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/', async (req, res) => {
  try {
    const plan = await StudyPlan.create({ ...req.body, userId: req.user._id })
    res.status(201).json({ plan })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const plan = await StudyPlan.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id }, req.body, { new: true }
    )
    if (!plan) return res.status(404).json({ message: 'Plan not found' })
    res.json({ plan })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await StudyPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
