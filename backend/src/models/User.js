import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar:   { type: String, default: '' },
  settings: {
    theme:              { type: String, enum: ['dark', 'light'], default: 'dark' },
    dailyGoalHours:     { type: Number, default: 4 },
    pomodoroWork:       { type: Number, default: 25 },
    pomodoroBreak:      { type: Number, default: 5 },
    pomodoroLongBreak:  { type: Number, default: 15 },
    notifications:      { type: Boolean, default: true },
  },
  totalStudyHours: { type: Number, default: 0 },
  streak:          { type: Number, default: 0 },
  lastStudyDate:   { type: Date },
  refreshToken:    { type: String, select: false },
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.refreshToken
  return obj
}

export default mongoose.model('User', userSchema)
