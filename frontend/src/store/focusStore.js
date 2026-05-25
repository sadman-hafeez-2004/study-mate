import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sessionsAPI } from '../utils/api.js'
import { useAuthStore } from './authStore.js'

export const useFocusStore = create(persist(
  (set, get) => ({
    mode: { key: 'pomodoro', label: 'Pomodoro', icon: '🍅', mins: 25 },
    phase: 'idle', // 'idle' | 'running' | 'break'
    remaining: 25 * 60,
    elapsed: 0,
    sessionId: null,
    pomos: 0,
    topic: null, // { skillId, mainTopicId, subTopicId, name }
    lastTick: null,

    setMode: (mode) => {
      if (get().phase === 'idle') {
        set({ mode, remaining: mode.mins * 60 })
      }
    },
    setTopic: (topic) => set({ topic }),
    
    startSession: async () => {
      const { mode, topic } = get()
      try {
        const r = await sessionsAPI.start({
          topicId: topic?.skillId || undefined,
          mainTopicId: topic?.mainTopicId || undefined,
          subTopicId: topic?.subTopicId || undefined,
          topicName: topic?.name || 'General',
          type: mode.key,
          plannedDuration: mode.mins,
        })
        set({ 
          sessionId: r.session._id,
          elapsed: 0,
          remaining: mode.mins * 60,
          phase: 'running',
          lastTick: Date.now()
        })
        return true
      } catch (err) {
        return false
      }
    },

    stopSession: async () => {
      const { sessionId, elapsed, mode } = get()
      if (sessionId) {
        sessionsAPI.end(sessionId, { actualDuration: parseFloat((elapsed / 60).toFixed(2)), status: 'abandoned' }).catch(()=>{})
      }
      set({ phase: 'idle', remaining: mode.mins * 60, elapsed: 0, sessionId: null, lastTick: null })
    },

    skipBreak: () => {
      const { mode } = get()
      set({ phase: 'idle', remaining: mode.mins * 60, lastTick: null })
    },

    tick: async () => {
      const state = get()
      if (state.phase !== 'running' && state.phase !== 'break') return

      const now = Date.now()
      const diff = Math.floor((now - state.lastTick) / 1000)
      if (diff < 1) return

      const newRemaining = state.remaining - diff
      
      if (newRemaining <= 0) {
        if (state.phase === 'running') {
          if (state.sessionId) {
            sessionsAPI.end(state.sessionId, { actualDuration: parseFloat(((state.elapsed + state.remaining) / 60).toFixed(2)) }).catch(()=>{})
          }
          const user = useAuthStore.getState().user
          const breakMins = user?.settings?.pomodoroBreak || 5
          set({ 
            pomos: state.pomos + 1, 
            phase: 'break', 
            remaining: breakMins * 60, 
            lastTick: now,
            elapsed: state.elapsed + state.remaining
          })
        } else {
          set({ phase: 'idle', remaining: state.mode.mins * 60, lastTick: null })
        }
      } else {
        set({ 
          remaining: newRemaining, 
          elapsed: state.phase === 'running' ? state.elapsed + diff : state.elapsed,
          lastTick: now
        })
      }
    }
  }),
  {
    name: 'studymate-focus'
  }
))
