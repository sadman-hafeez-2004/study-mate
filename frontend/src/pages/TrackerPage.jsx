import React, { useEffect, useState } from 'react'
import { topicsAPI, statsAPI } from '../utils/api.js'
import { TrendingUp, Target, Award, Clock, Zap, BookOpen } from 'lucide-react'
import { Card, PageHeader, ProgressBar, EmptyState, SkeletonCard, Badge } from '../components/ui'
import toast from 'react-hot-toast'

export default function TrackerPage() {
  const [topics, setTopics]   = useState([])
  const [heatmap, setHeatmap] = useState([])
  const [year]                = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([topicsAPI.getAll(), statsAPI.heatmap(year)])
      .then(([t, h]) => { setTopics(t.topics); setHeatmap(h.heatmap) })
      .catch(() => toast.error('Failed to load tracker'))
      .finally(() => setLoading(false))
  }, [year])

  const heatmapMap = {}
  heatmap.forEach(d => { heatmapMap[d._id] = d.mins })

  const getColor = (mins) => {
    if (!mins || mins === 0) return 'var(--color-surface-hover)'
    if (mins < 30)  return 'rgba(79, 70, 229, 0.3)'
    if (mins < 60)  return 'rgba(79, 70, 229, 0.5)'
    if (mins < 120) return 'rgba(79, 70, 229, 0.8)'
    return 'rgba(79, 70, 229, 1)'
  }

  const startDate  = new Date(`${year}-01-01`)
  const firstDow   = startDate.getDay()
  const padDays    = firstDow === 0 ? 6 : firstDow - 1
  const allDays    = []
  for (let d = new Date(startDate); d.getFullYear() === year; d.setDate(d.getDate()+1))
    allDays.push(new Date(d).toISOString().slice(0,10))
  const paddedDays = [...Array(padDays).fill(null), ...allDays]

  const totalHours = topics.reduce((s,t) => s + t.totalHours, 0)

  if (loading) return <TrackerSkeleton />

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Progress Tracker"
        description="Monitor your long-term goals: the 100-hour rule, 10,000-hour mastery, and daily activity."
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        {[
          { icon: Clock, color: 'primary', label: 'Total Hours', value: `${totalHours.toFixed(1)}h` },
          { icon: Target, color: 'accent', label: 'Active Topics', value: topics.length },
          { icon: Zap, color: 'secondary', label: '100h Targets', value: topics.filter(t => t.targetHours <= 200).length },
          { icon: Award, color: 'success', label: 'Mastered Topics', value: topics.filter(t => t.level === 'mastered').length },
        ].map((s, i) => (
          <Card key={i} className="flex flex-col gap-3 p-5">
            <div className={`w-10 h-10 rounded-xl bg-${s.color}/10 flex items-center justify-center text-${s.color}`}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="font-heading font-bold text-3xl text-text-primary">{s.value}</p>
              <p className="text-text-muted text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Heatmap */}
      <Card className="overflow-x-auto p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-accent/10 rounded-lg text-accent">
            <Zap size={20} />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-lg text-text-primary">Study Activity {year}</h2>
            <p className="text-text-muted text-sm">Your daily focus sessions</p>
          </div>
        </div>
        
        <div className="grid gap-1 min-w-max pb-2" style={{ gridTemplateColumns:'repeat(53,1fr)' }}>
          {Array.from({length:53}).map((_,week) => (
            <div key={week} className="flex flex-col gap-1">
              {Array.from({length:7}).map((_,dow) => {
                const day  = paddedDays[week*7+dow]
                const mins = day ? (heatmapMap[day]||0) : null
                return (
                  <div key={dow} title={day ? `${day}: ${mins?(mins/60).toFixed(1)+'h':'No study'}` : ''}
                    className={`w-3.5 h-3.5 rounded-[3px] transition-all duration-300 ${day && mins > 0 ? 'hover:scale-125 cursor-pointer shadow-sm' : 'opacity-40'}`}
                    style={{ background: day ? getColor(mins) : 'transparent' }} />
                )
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs font-medium text-text-muted border-t border-border/50 pt-4">
          <span>Less</span>
          {['var(--color-surface-hover)', 'rgba(79, 70, 229, 0.3)', 'rgba(79, 70, 229, 0.5)', 'rgba(79, 70, 229, 0.8)', 'rgba(79, 70, 229, 1)'].map(c=>(
            <div key={c} className="w-3.5 h-3.5 rounded-[3px] shadow-sm" style={{background:c}}/>
          ))}
          <span>More</span>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 100h rule */}
        <Card className="p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
              <Target size={20} />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg text-text-primary">100 Hours Rule</h2>
              <p className="text-text-muted text-sm">Become genuinely competent</p>
            </div>
          </div>
          
          {topics.length === 0 ? (
            <div className="py-8">
              <EmptyState 
                icon={BookOpen} 
                title="No active topics" 
                description="Start tracking a skill to see your 100-hour progress here." 
                className="bg-transparent border-0 shadow-none p-0"
              />
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
              {topics.map(t => {
                const pct  = Math.min(100,(t.totalHours/100)*100)
                const left = Math.max(0,100-t.totalHours).toFixed(1)
                const LEVEL_COLORS = { beginner:'secondary', intermediate:'accent', advanced:'warning', mastered:'success' }
                const badgeVariant = LEVEL_COLORS[t.level] || 'primary'
                
                return (
                  <div key={t._id} className="bg-surface rounded-xl p-4 border border-border/60 hover:border-border transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-bg-secondary flex items-center justify-center text-xl shrink-0">
                        {t.icon||'📚'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-text-primary truncate">{t.name}</p>
                        <Badge variant={badgeVariant} size="sm" className="mt-1">{t.level}</Badge>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-end mb-1.5">
                      <span className="font-heading font-bold text-xl text-text-primary">
                        {t.totalHours.toFixed(1)}<span className="text-text-muted text-sm font-medium">/100h</span>
                      </span>
                      <span className="text-sm font-bold" style={{color:t.color||'var(--color-primary)'}}>{Math.round(pct)}%</span>
                    </div>
                    
                    <ProgressBar progress={pct} color={t.color} size="md" className="mb-2" />
                    
                    <p className="text-text-secondary text-xs font-medium">
                      {pct >= 100 ? (
                        <span className="text-success flex items-center gap-1"><Award size={12}/> Target reached!</span>
                      ) : (
                        `${left}h to go`
                      )}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* 10,000h rule */}
        <Card className="p-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-success/10 rounded-lg text-success">
              <Award size={20} />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg text-text-primary">10,000 Hours Rule</h2>
              <p className="text-text-muted text-sm">Path to world-class mastery</p>
            </div>
          </div>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
            {topics.filter(t=>t.totalHours>0).map(t => {
              const pct = Math.min(100,(t.totalHours/10000)*100)
              const daysSince = Math.max(1,Math.ceil((Date.now()-new Date(t.createdAt))/86400000))
              const dailyRate = t.totalHours/daysSince
              const daysLeft  = dailyRate>0 ? Math.ceil((10000-t.totalHours)/dailyRate) : Infinity
              const yearsLeft = (daysLeft/365).toFixed(1)
              const SIZE=80; const R=30; const CIRC=2*Math.PI*R
              
              return (
                <div key={t._id} className="bg-surface rounded-xl p-4 border border-border/60 hover:border-border transition-colors flex gap-4 items-center">
                  <div className="relative w-20 h-20 flex-shrink-0 drop-shadow-sm">
                    <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-sm" style={{transform:'rotate(-90deg)'}}>
                      <circle cx="40" cy="40" r={R} fill="none" stroke="var(--color-bg-tertiary)" strokeWidth="8"/>
                      <circle cx="40" cy="40" r={R} fill="none" stroke={t.color||'var(--color-primary)'} strokeWidth="8"
                        strokeDasharray={`${CIRC*pct/100} ${CIRC*(1-pct/100)}`} strokeLinecap="round" className="transition-all duration-1000 ease-out"/>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[11px] font-bold text-text-primary">{pct.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl shrink-0">{t.icon}</span>
                      <p className="font-semibold text-text-primary truncate">{t.name}</p>
                    </div>
                    <p className="font-heading font-bold text-2xl text-text-primary mt-1">
                      {t.totalHours.toFixed(0)}<span className="text-text-muted text-sm font-medium">/10,000h</span>
                    </p>
                    <p className="text-text-secondary text-[11px] font-medium mt-1.5 bg-bg-secondary px-2 py-1 rounded inline-block">
                      {pct>=100 ? '🏆 Mastery achieved!' : daysLeft===Infinity ? 'Start logging sessions' : `≈${yearsLeft}y at current pace`}
                    </p>
                  </div>
                </div>
              )
            })}
            {topics.filter(t=>t.totalHours>0).length===0 && (
              <div className="py-8">
                <EmptyState 
                  icon={Clock} 
                  title="No logged hours" 
                  description="Start logging focus sessions to track your mastery journey." 
                  className="bg-transparent border-0 shadow-none p-0"
                />
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function TrackerSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-6">
        <SkeletonCard className="h-8 w-48 mb-2" />
        <SkeletonCard className="h-4 w-64" />
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <SkeletonCard key={i} className="h-28" />)}
      </div>
      
      <SkeletonCard className="h-64" />
      
      <div className="grid lg:grid-cols-2 gap-6">
        <SkeletonCard className="h-[400px]" />
        <SkeletonCard className="h-[400px]" />
      </div>
    </div>
  )
}
