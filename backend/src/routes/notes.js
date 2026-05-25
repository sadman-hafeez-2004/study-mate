import { Router } from 'express'
import Note from '../models/Note.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res) => {
  try {
    const { topicId, tag, pinned } = req.query
    const filter = { userId: req.user._id }
    if (topicId) filter.topicId = topicId
    if (tag) filter.tags = tag
    if (pinned) filter.isPinned = true
    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 })
    res.json({ notes })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/search', async (req, res) => {
  try {
    const notes = await Note.find(
      { userId: req.user._id, $text: { $search: req.query.q } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } }).limit(20)
    res.json({ notes })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id })
    if (!note) return res.status(404).json({ message: 'Note not found' })
    res.json({ note })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/', async (req, res) => {
  try {
    const note = await Note.create({ ...req.body, userId: req.user._id })
    res.status(201).json({ note })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...req.body, updatedAt: new Date() }, { new: true }
    )
    if (!note) return res.status(404).json({ message: 'Note not found' })
    res.json({ note })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

export default router
