import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topicId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  mainTopicId:     { type: mongoose.Schema.Types.ObjectId },
  subTopicId:      { type: mongoose.Schema.Types.ObjectId },
  topicName:       { type: String, default: 'General' },
  type:            { type: String, enum: ['pomodoro', 'deep', 'quick'], default: 'pomodoro' },
  plannedDuration: { type: Number, required: true },
  actualDuration:  { type: Number, default: 0 },
  status:          { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
  notes:           { type: String, default: '' },
  distractions:    { type: Number, default: 0 },
  mood:            { type: String, enum: ['great', 'good', 'okay', 'tired', 'stressed'], default: 'good' },
  startedAt:       { type: Date, default: Date.now },
  endedAt:         { type: Date },
}, { timestamps: true })

export default mongoose.model('Session', sessionSchema)
