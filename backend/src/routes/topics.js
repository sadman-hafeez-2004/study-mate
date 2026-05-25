import { Router } from 'express'
import Topic from '../models/Topic.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

/* ═══════════════════════════════════════════════════
   SKILL (top-level) CRUD
   ═══════════════════════════════════════════════════ */

// GET all skills
router.get('/', async (req, res) => {
  try {
    const topics = await Topic.find({ userId: req.user._id, isArchived: false }).sort('-updatedAt')
    res.json({ topics })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// GET one skill
router.get('/:id', async (req, res) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!topic) return res.status(404).json({ message: 'Topic not found' })
    res.json({ topic })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

// CREATE skill
router.post('/', async (req, res) => {
  try {
    const topic = await Topic.create({ ...req.body, userId: req.user._id })
    res.status(201).json({ topic })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// UPDATE skill
router.put('/:id', async (req, res) => {
  try {
    const topic = await Topic.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body, { new: true, runValidators: true }
    )
    if (!topic) return res.status(404).json({ message: 'Topic not found' })
    res.json({ topic })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// Log hours on skill level
router.patch('/:id/hours', async (req, res) => {
  try {
    const { hours } = req.body
    const topic = await Topic.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $inc: { totalHours: hours }, lastStudied: new Date() },
      { new: true }
    )
    if (!topic) return res.status(404).json({ message: 'Topic not found' })
    res.json({ topic })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// DELETE skill
router.delete('/:id', async (req, res) => {
  try {
    await Topic.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    res.json({ message: 'Topic deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

/* ═══════════════════════════════════════════════════
   MAIN TOPIC CRUD (nested under skill)
   ═══════════════════════════════════════════════════ */

// ADD main topic
router.post('/:id/main-topics', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    skill.mainTopics.push(req.body)
    await skill.save()
    res.status(201).json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// UPDATE main topic
router.put('/:id/main-topics/:mtId', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    Object.assign(mt, req.body)
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// DELETE main topic
router.delete('/:id/main-topics/:mtId', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    skill.mainTopics.pull(req.params.mtId)
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// LOG hours on main topic
router.patch('/:id/main-topics/:mtId/hours', async (req, res) => {
  try {
    const { hours } = req.body
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    mt.totalHours = (mt.totalHours || 0) + hours
    mt.lastStudied = new Date()
    skill.totalHours = (skill.totalHours || 0) + hours
    skill.lastStudied = new Date()
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

/* ═══════════════════════════════════════════════════
   SUB TOPIC CRUD (nested under main topic)
   ═══════════════════════════════════════════════════ */

// ADD sub topic
router.post('/:id/main-topics/:mtId/sub-topics', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    mt.subTopics.push(req.body)
    await skill.save()
    res.status(201).json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// UPDATE sub topic
router.put('/:id/main-topics/:mtId/sub-topics/:stId', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    const st = mt.subTopics.id(req.params.stId)
    if (!st) return res.status(404).json({ message: 'Sub topic not found' })
    Object.assign(st, req.body)
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// DELETE sub topic
router.delete('/:id/main-topics/:mtId/sub-topics/:stId', async (req, res) => {
  try {
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    mt.subTopics.pull(req.params.stId)
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

// LOG hours on sub topic
router.patch('/:id/main-topics/:mtId/sub-topics/:stId/hours', async (req, res) => {
  try {
    const { hours } = req.body
    const skill = await Topic.findOne({ _id: req.params.id, userId: req.user._id })
    if (!skill) return res.status(404).json({ message: 'Skill not found' })
    const mt = skill.mainTopics.id(req.params.mtId)
    if (!mt) return res.status(404).json({ message: 'Main topic not found' })
    const st = mt.subTopics.id(req.params.stId)
    if (!st) return res.status(404).json({ message: 'Sub topic not found' })
    st.totalHours = (st.totalHours || 0) + hours
    st.lastStudied = new Date()
    mt.totalHours = (mt.totalHours || 0) + hours
    mt.lastStudied = new Date()
    skill.totalHours = (skill.totalHours || 0) + hours
    skill.lastStudied = new Date()
    await skill.save()
    res.json({ topic: skill })
  } catch (err) { res.status(400).json({ message: err.message }) }
})

export default router
