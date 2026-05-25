import React, { useState, useEffect } from 'react'
import { sessionsAPI, topicsAPI } from '../utils/api.js'
import { useAuthStore } from '../store/authStore.js'
import { useFocusStore } from '../store/focusStore.js'
import { Play, Square, SkipForward, Timer, Zap, BookOpen, Brain, Clock, Coffee, Target } from 'lucide-react'
import { Card, PageHeader, Button, Badge, Select, EmptyState } from '../components/ui'

const MODES = [
  { key: 'pomodoro', label: 'Pomodoro', icon: Timer, mins: 25 },
  { key: 'deep',     label: 'Deep Work', icon: Brain, mins: 50 },
  { key: 'quick',    label: 'Quick',     icon: Zap, mins: 10 },
]

export default function FocusPage() {
  const { user } = useAuthStore()
  const [topics, setTopics] = useState([])
  const [recentSessions, setRecent] = useState([])

  // Zustand state
  const {
    mode, setMode, phase, remaining, elapsed, pomos,
    topic: selectedTopic, setTopic, startSession, stopSession, skipBreak
  } = useFocusStore()

  useEffect(() => {
    topicsAPI.getAll().then(r => setTopics(r.topics)).catch(() => {})
    fetchRecent()
  }, [])

  const fetchRecent = () => {
    sessionsAPI.getAll({ limit: 5 }).then(r => setRecent(r.sessions)).catch(() => {})
  }

  // Refresh recent when returning to idle (session finished)
  useEffect(() => {
    if (phase === 'idle') fetchRecent()
  }, [phase])

  const getTopicOptions = () => {
    const opts = []
    topics.forEach(skill => {
      opts.push({ value: JSON.stringify({ skillId: skill._id, name: skill.name }), label: `${skill.icon || '📚'} ${skill.name}` })
      skill.mainTopics?.forEach(mt => {
        opts.push({ value: JSON.stringify({ skillId: skill._id, mainTopicId: mt._id, name: mt.name }), label: `  ↳ ${mt.icon || '📖'} ${mt.name}` })
        mt.subTopics?.forEach(st => {
          opts.push({ value: JSON.stringify({ skillId: skill._id, mainTopicId: mt._id, subTopicId: st._id, name: st.name }), label: `    • ${st.name}` })
        })
      })
    })
    return opts
  }

  const handleTopicSelect = (e) => {
    const val = e.target.value
    if (!val) {
      setTopic(null)
      return
    }
    setTopic(JSON.parse(val))
  }

  const workSecs = mode.mins * 60
  const breakSecs = (user?.settings?.pomodoroBreak || 5) * 60
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0')
  const secs = String(remaining % 60).padStart(2, '0')
  const total = phase === 'break' ? breakSecs : workSecs
  const progress = Math.max(0, Math.min(1, 1 - remaining / total))
  
  // Timer ring calculations
  const SIZE = 280; const R = 120; const CIRC = 2 * Math.PI * R
  const ringColor = phase === 'break' ? 'var(--color-success)' : phase === 'running' ? 'var(--color-primary)' : 'var(--color-border)'
  const ringGlow = phase === 'break' ? 'var(--color-success-glow)' : phase === 'running' ? 'var(--color-primary-glow)' : 'transparent'

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Focus Session"
        description="Deep work builds mastery. Eliminate distractions."
        action={
          <div className="flex gap-2">
            <Badge variant="primary" icon={<Target size={14} />}>
              {pomos} Pomodoros Today
            </Badge>
          </div>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Timer section (Left) */}
        <div className="lg:col-span-7">
          <Card className="flex flex-col items-center gap-8 p-6 sm:p-12 animate-scale-in">
            {/* Mode selector */}
            <div className="flex gap-2 bg-bg-secondary p-1.5 rounded-2xl w-full max-w-md mx-auto">
              {MODES.map(m => {
                const Icon = m.icon;
                const isActive = mode.key === m.key;
                return (
                  <button 
                    key={m.key}
                    onClick={() => setMode(m)}
                    disabled={phase !== 'idle'}
                    className={`
                      flex-1 py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-sm font-medium rounded-xl transition-all duration-300
                      ${isActive ? 'bg-surface text-primary shadow-sm scale-100' : 'text-text-muted hover:text-text-primary hover:bg-surface/50 scale-95'}
                      disabled:opacity-50 disabled:cursor-not-allowed
                    `}
                  >
                    <Icon size={16} className={isActive ? 'text-primary' : 'text-text-muted'} /> 
                    <span>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {/* SVG Ring Timer */}
            <div className="relative group" style={{ width: SIZE, height: SIZE }}>
              {/* Outer glow ring when running */}
              {phase !== 'idle' && (
                <div 
                  className="absolute inset-0 rounded-full blur-2xl opacity-50 animate-pulse-gentle transition-colors duration-1000"
                  style={{ backgroundColor: ringGlow }}
                />
              )}
              
              <svg width={SIZE} height={SIZE} className="-rotate-90 relative z-10" style={{ transform: 'rotate(-90deg)' }}>
                {/* Background track */}
                <circle 
                  cx={SIZE/2} cy={SIZE/2} r={R} 
                  fill="none" 
                  stroke="var(--color-bg-secondary)" 
                  strokeWidth={12} 
                />
                
                {/* Progress ring */}
                <circle 
                  cx={SIZE/2} cy={SIZE/2} r={R} 
                  fill="none" 
                  stroke={ringColor} 
                  strokeWidth={12}
                  strokeDasharray={`${CIRC * progress} ${CIRC * (1 - progress)}`}
                  strokeLinecap="round"
                  style={{ 
                    transition: phase === 'idle' ? 'stroke-dasharray 0s, stroke 0.5s' : 'stroke-dasharray 1s linear, stroke 0.5s',
                    filter: phase !== 'idle' ? `drop-shadow(0 0 8px ${ringColor}80)` : 'none'
                  }} 
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                <span className={`font-mono font-bold text-6xl tracking-wider transition-colors duration-300 ${phase === 'running' ? 'text-text-primary' : phase === 'break' ? 'text-success' : 'text-text-primary'}`}>
                  {mins}:{secs}
                </span>
                
                <div className="flex items-center gap-1.5 mt-3 text-sm font-medium tracking-widest uppercase">
                  {phase === 'idle' && <><Timer size={14} className="text-text-muted" /> <span className="text-text-muted">{mode.label}</span></>}
                  {phase === 'running' && <><Target size={14} className="text-primary animate-pulse" /> <span className="text-primary">Focusing</span></>}
                  {phase === 'break' && <><Coffee size={14} className="text-success animate-bounce" /> <span className="text-success">Break Time</span></>}
                </div>
                
                {pomos > 0 && (
                  <div className="flex gap-1 mt-4">
                    {[...Array(Math.min(pomos, 5))].map((_, i) => (
                      <div key={i} className="w-2 h-2 rounded-full bg-primary shadow-glow" />
                    ))}
                    {pomos > 5 && <span className="text-xs text-text-muted ml-1">+{pomos - 5}</span>}
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex gap-4">
              {phase === 'idle' && (
                <Button 
                  onClick={startSession} 
                  size="lg" 
                  leftIcon={<Play size={20} className="fill-current" />}
                  className="px-10 rounded-full shadow-glow"
                >
                  Start Focus
                </Button>
              )}
              
              {phase === 'running' && (
                <Button 
                  onClick={stopSession} 
                  variant="danger" 
                  size="lg" 
                  leftIcon={<Square size={18} className="fill-current" />}
                  className="px-10 rounded-full"
                >
                  Stop Session
                </Button>
              )}
              
              {phase === 'break' && (
                <Button 
                  onClick={skipBreak} 
                  variant="secondary" 
                  size="lg" 
                  leftIcon={<SkipForward size={18} />}
                  className="px-10 rounded-full"
                >
                  Skip Break
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Info & Settings (Right) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Topic selector */}
          <Card className={`p-6 transition-all duration-300 animate-fade-in-up ${phase !== 'idle' ? 'opacity-60 pointer-events-none filter grayscale-[50%]' : ''}`} style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={18} className="text-secondary" />
              <h3 className="font-heading font-semibold text-text-primary">Session Topic</h3>
            </div>
            
            <Select 
              value={selectedTopic ? JSON.stringify(selectedTopic) : ''}
              onChange={handleTopicSelect}
              disabled={phase !== 'idle'}
              options={[
                { value: '', label: 'General (no specific topic)' },
                ...getTopicOptions()
              ]}
              className="font-medium"
            />
            
            {selectedTopic && (
              <div className="mt-3 p-3 bg-primary/5 rounded-xl border border-primary/10 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Target size={16} />
                </div>
                <div>
                  <p className="text-xs text-text-muted font-medium uppercase tracking-wider mb-0.5">Current Focus</p>
                  <p className="text-sm font-medium text-text-primary">{selectedTopic.name}</p>
                </div>
              </div>
            )}
          </Card>

          {/* Today's Progress */}
          <div className="grid grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <Card className="flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                <Target size={20} />
              </div>
              <p className="font-heading font-bold text-3xl text-text-primary">{pomos}</p>
              <p className="text-text-muted text-sm mt-1 font-medium">Pomodoros</p>
            </Card>
            
            <Card className="flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center mb-3">
                <Clock size={20} />
              </div>
              <p className="font-heading font-bold text-3xl text-text-primary">
                {phase === 'running' ? Math.round(elapsed / 60) : 0}
              </p>
              <p className="text-text-muted text-sm mt-1 font-medium">Session Mins</p>
            </Card>
          </div>

          {/* Recent sessions */}
          <Card className="p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-text-primary flex items-center gap-2">
                <Zap size={18} className="text-accent" /> Recent Sessions
              </h3>
            </div>
            
            {recentSessions.length === 0 ? (
              <EmptyState 
                icon={Timer}
                title="No recent sessions"
                description="Your completed focus sessions will appear here."
                className="py-6"
              />
            ) : (
              <div className="space-y-3">
                {recentSessions.map(s => (
                  <div key={s._id} className="flex items-center justify-between p-3 rounded-xl bg-bg-secondary border border-border group hover:border-border-light transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${s.status === 'completed' ? 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-text-muted'}`} />
                      <div>
                        <p className="text-text-primary text-sm font-medium group-hover:text-primary transition-colors">{s.topicName}</p>
                        <p className="text-text-muted text-xs mt-0.5">{s.type} · {new Date(s.startedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant={s.status === 'completed' ? 'success' : 'surface'}>
                      {s.actualDuration}m
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
