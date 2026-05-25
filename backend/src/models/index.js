import mongoose from 'mongoose'

const timeBlockSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topicId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  color:       { type: String, default: '#4F46E5' },
  date:        { type: String, required: true, index: true },
  startTime:   { type: Date, required: true },
  endTime:     { type: Date, required: true },
  isCompleted: { type: Boolean, default: false },
}, { timestamps: true })

export const TimeBlock = mongoose.model('TimeBlock', timeBlockSchema)

const studyPlanSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title:          { type: String, required: true },
  description:    { type: String, default: '' },
  topicIds:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
  startDate:      { type: Date, required: true },
  endDate:        { type: Date, required: true },
  dailyHoursGoal: { type: Number, default: 4 },
  isActive:       { type: Boolean, default: true },
}, { timestamps: true })

export const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema)

const revisionSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topicId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
  topicName:   { type: String },
  dueDate:     { type: Date, required: true, index: true },
  intervalDays:{ type: Number, default: 1 },
  easeFactor:  { type: Number, default: 2.5 },
  repetitions: { type: Number, default: 0 },
  status:      { type: String, enum: ['due', 'upcoming', 'completed'], default: 'upcoming' },
  lastQuality: { type: Number },
}, { timestamps: true })

export const Revision = mongoose.model('Revision', revisionSchema)
