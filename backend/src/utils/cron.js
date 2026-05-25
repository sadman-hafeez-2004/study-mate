import cron from 'node-cron'
import User from '../models/User.js'
import Session from '../models/Session.js'
import { Revision } from '../models/index.js'

export const setupCron = () => {
  // Midnight: update streaks
  cron.schedule('0 0 * * *', async () => {
    try {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      yesterday.setHours(0, 0, 0, 0)
      const dayEnd = new Date(yesterday)
      dayEnd.setHours(23, 59, 59, 999)

      const activeUsers = await Session.distinct('userId', {
        status: 'completed', startedAt: { $gte: yesterday, $lte: dayEnd },
      })

      await User.updateMany(
        { _id: { $nin: activeUsers }, lastStudyDate: { $lt: yesterday } },
        { $set: { streak: 0 } }
      )

      for (const userId of activeUsers) {
        await User.findByIdAndUpdate(userId, { $inc: { streak: 1 }, lastStudyDate: new Date() })
      }
      console.log(`[CRON] Streaks updated for ${activeUsers.length} users`)
    } catch (err) {
      console.error('[CRON] Streak error:', err.message)
    }
  })

  // 8am: mark overdue revisions
  cron.schedule('0 8 * * *', async () => {
    try {
      const result = await Revision.updateMany(
        { dueDate: { $lte: new Date() }, status: 'upcoming' },
        { $set: { status: 'due' } }
      )
      console.log(`[CRON] Marked ${result.modifiedCount} revisions as due`)
    } catch (err) {
      console.error('[CRON] Revision error:', err.message)
    }
  })
}
