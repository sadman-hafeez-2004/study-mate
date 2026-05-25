import { Router } from 'express'
import { TimeBlock } from '../models/index.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res) => {
  try {
    const { date, start, end } = req.query
    const filter = { userId: req.user._id }
    if (date) filter.date = date
    if (start && end) filter.date = { $gte: start, $lte: end }
    const blocks = await TimeBlock.find(filter).sort('startTime')
    res.json({ blocks })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/', async (req, res) => {
  try {
    const block = await TimeBlock.create({ ...req.body, userId: req.user._id })
    res.status(201).json({ block })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const block = await TimeBlock.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id }, req.body, { new: true }
    )
    if (!block) return res.status(404).json({ message: 'Block not found' })
    res.json({ block })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.patch('/:id/complete', async (req, res) => {
  try {
    const block = await TimeBlock.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isCompleted: true }, { new: true }
    )
    res.json({ block })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await TimeBlock.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
