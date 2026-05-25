import mongoose from 'mongoose'

/* ── Sub Topic ───────────────────────────────────── */
const subTopicSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  targetHours:     { type: Number, default: 10 },
  totalHours:      { type: Number, default: 0 },
  isCompleted:     { type: Boolean, default: false },
  lastStudied:     { type: Date },
}, { timestamps: true })

subTopicSchema.virtual('progressPercent').get(function () {
  if (this.targetHours <= 0) return 0
  return Math.min(100, Math.round((this.totalHours / this.targetHours) * 100))
})
subTopicSchema.set('toJSON', { virtuals: true })

/* ── Main Topic ──────────────────────────────────── */
const mainTopicSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  targetHours:     { type: Number, default: 50 },
  totalHours:      { type: Number, default: 0 },
  icon:            { type: String, default: '📖' },
  lastStudied:     { type: Date },
  subTopics:       [subTopicSchema],
}, { timestamps: true })

mainTopicSchema.virtual('progressPercent').get(function () {
  if (this.targetHours <= 0) return 0
  return Math.min(100, Math.round((this.totalHours / this.targetHours) * 100))
})
mainTopicSchema.virtual('subTopicCount').get(function () {
  return this.subTopics ? this.subTopics.length : 0
})
mainTopicSchema.set('toJSON', { virtuals: true })

/* ── Skill (top-level) ───────────────────────────── */
const skillSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name:            { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  color:           { type: String, default: '#4F46E5' },
  icon:            { type: String, default: '📚' },
  targetHours:     { type: Number, default: 100 },
  totalHours:      { type: Number, default: 0 },
  level:           { type: String, enum: ['beginner', 'intermediate', 'advanced', 'mastered'], default: 'beginner' },
  isArchived:      { type: Boolean, default: false },
  tags:            [{ type: String }],
  mainTopics:      [mainTopicSchema],
  lastStudied:     { type: Date },
  nextRevision:    { type: Date },
  revisionCount:   { type: Number, default: 0 },
}, { timestamps: true })

skillSchema.virtual('progressPercent').get(function () {
  if (this.targetHours <= 0) return 0
  return Math.min(100, Math.round((this.totalHours / this.targetHours) * 100))
})
skillSchema.virtual('mainTopicCount').get(function () {
  return this.mainTopics ? this.mainTopics.length : 0
})
skillSchema.set('toJSON', { virtuals: true })

// Keep backward compat: the model name stays 'Topic' in DB
export default mongoose.model('Topic', skillSchema)
