import mongoose from 'mongoose'

const noteSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topicId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  title:      { type: String, required: true, trim: true },
  content:    { type: String, default: '' },
  summary:    { type: String, default: '' },
  tags:       [{ type: String, lowercase: true, trim: true }],
  isPinned:   { type: Boolean, default: false },
  isRevision: { type: Boolean, default: false },
  color:      { type: String, default: '' },
}, { timestamps: true })

noteSchema.index({ title: 'text', content: 'text', tags: 'text' })

export default mongoose.model('Note', noteSchema)
