import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { statsAPI, topicsAPI } from '../utils/api.js'
import { useAuthStore } from '../store/authStore.js'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Timer, BookOpen, RefreshCw, Flame, TrendingUp, Clock, Target, Plus, ChevronRight } from 'lucide-react'
import { Card, StatCard, PageHeader, EmptyState, Skeleton, SkeletonCard, ProgressBar, Button } from '../components/ui'
import toast from 'react-hot-toast'

const PIE_COLORS = ['#4F46E5','#0EA5E9','#F59E0B','#10B981','#EF4444']

export default function Dashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState(null)
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([statsAPI.dashboard(), topicsAPI.getAll()])
      .then(([s, t]) => { setStats(s); setTopics(t.topics) })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  
  if (loading) {
    return <DashboardSkeleton greeting={`${greeting}, ${user?.name?.split(' ')[0]} 👋`} />
  }

  const todayHours = ((stats?.todayStudyMins || 0) / 60).toFixed(1)
  const goalHours  = user?.settings?.dailyGoalHours || 4
  const goalPct    = Math.min(100, Math.round((todayHours / goalHours) * 100))
  const weekData   = stats?.weeklyMins?.map(d => ({
    date:  d._id?.slice(5),
    hours: +(d.mins / 60).toFixed(1),
  })) || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={`${greeting}, ${user?.name?.split(' ')[0]} 👋`}
        description="Here's your study overview for today"
        action={
          <Link to="/focus">
            <Button leftIcon={<Timer size={18} />}>
              Start Focus Session
            </Button>
          </Link>
        }
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <StatCard 
            icon={Clock}
            color="primary" 
            title="Today's Study"
            value={`${todayHours}h`} 
          />
          <div className="mt-3 px-6 pb-5">
            <ProgressBar progress={goalPct} color="primary" height="sm" />
            <p className="text-text-muted text-xs mt-1.5 font-medium">{goalPct}% of {goalHours}h goal</p>
          </div>
        </div>
        
        <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <StatCard 
            icon={Timer}
            color="secondary" 
            title="Sessions Today"
            value={stats?.todaySessions || 0} 
          />
          <div className="mt-3 px-6 pb-5">
            <p className="text-text-muted text-xs mt-1.5 font-medium">Focus sessions completed</p>
          </div>
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <StatCard 
            icon={Flame}
            color="accent" 
            title="Study Streak"
            value={`${user?.streak || 0}d`} 
          />
          <div className="mt-3 px-6 pb-5">
            <p className="text-text-muted text-xs mt-1.5 font-medium text-accent">Keep it up!</p>
          </div>
        </div>

        <Link to="/revisions" className="block animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <StatCard 
            icon={RefreshCw}
            color="danger" 
            title="Due Revisions"
            value={stats?.dueRevisions || 0} 
            className="h-full hover:-translate-y-1 transition-transform duration-300 ring-1 ring-transparent hover:ring-danger/20"
          />
        </Link>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <Card className="lg:col-span-2 p-6">
          <h2 className="font-heading font-semibold text-text-primary mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" /> 
            Weekly Study Hours
          </h2>
          
          {weekData.length > 0 ? (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} 
                    axisLine={false} 
                    tickLine={false} 
                    dy={10}
                  />
                  <YAxis 
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} 
                    axisLine={false} 
                    tickLine={false} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--color-surface)', 
                      border: '1px solid var(--color-border)', 
                      borderRadius: '12px', 
                      color: 'var(--color-text-primary)',
                      boxShadow: 'var(--shadow-elevated)'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="var(--color-primary)" 
                    strokeWidth={3} 
                    fill="url(#grad)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState 
              icon={Timer}
              title="No sessions this week"
              description="Start a focus session to see your weekly study hours chart."
              actionLabel="Start Session"
              onAction={() => window.location.href = '/focus'}
              className="py-6"
            />
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-heading font-semibold text-text-primary mb-6 flex items-center gap-2">
            <BookOpen size={18} className="text-secondary" /> 
            Hours by Topic
          </h2>
          
          {topics.filter(t => t.totalHours > 0).length > 0 ? (
            <div className="flex flex-col h-full">
              <div className="h-[140px] mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={topics.slice(0,5)} 
                      dataKey="totalHours" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={45} 
                      outerRadius={70}
                      stroke="var(--color-surface)"
                      strokeWidth={2}
                      animationDuration={1500}
                    >
                      {topics.slice(0,5).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: 'var(--color-surface)', 
                        border: '1px solid var(--color-border)', 
                        borderRadius: '12px',
                        boxShadow: 'var(--shadow-elevated)'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-3 mt-auto">
                {topics.slice(0,4).map((t, i) => (
                  <div key={t._id} className="flex items-center justify-between text-sm group">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full transition-transform group-hover:scale-125" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-text-secondary font-medium truncate max-w-[120px] transition-colors group-hover:text-text-primary">{t.name}</span>
                    </div>
                    <span className="text-text-primary font-bold">{t.totalHours.toFixed(1)}<span className="text-text-muted font-normal text-xs ml-0.5">h</span></span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState 
              icon={BookOpen}
              title="No topic hours yet"
              actionLabel="Add Topic"
              onAction={() => window.location.href = '/topics'}
              className="py-4"
            />
          )}
        </Card>
      </div>

      {/* Topics progress */}
      <Card className="p-6 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading font-semibold text-text-primary flex items-center gap-2">
            <Target size={18} className="text-accent" /> Topic Progress
          </h2>
          <Link to="/topics">
            <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={16} />}>
              View All
            </Button>
          </Link>
        </div>
        
        {topics.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topics.map((t, i) => {
              const pct = Math.min(100, Math.round((t.totalHours / t.targetHours) * 100))
              return (
                <div 
                  key={t._id} 
                  className="bg-bg-secondary rounded-2xl p-5 border border-border transition-all duration-300 hover:border-border-light hover:shadow-soft hover:-translate-y-1 animate-fade-in-up"
                  style={{ animationDelay: `${0.7 + (i * 0.1)}s` }}
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-xl shadow-sm border border-border/50 shrink-0">
                      {t.icon || '📚'}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="font-semibold text-text-primary truncate">{t.name}</p>
                      <p className="text-xs text-text-muted capitalize mt-0.5">{t.level}</p>
                    </div>
                    <div className="bg-surface px-2 py-1 rounded-lg border border-border/50">
                      <span className="text-sm font-bold text-text-primary">{t.totalHours.toFixed(1)}</span>
                      <span className="text-xs text-text-muted ml-0.5">h</span>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-text-secondary">Progress</span>
                      <span className="text-text-primary">{pct}%</span>
                    </div>
                    <div className="w-full bg-bg-tertiary rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${pct}%`, background: t.color || 'var(--color-primary)', boxShadow: `0 0 10px ${t.color || 'var(--color-primary)'}66` }} 
                      />
                    </div>
                    <div className="text-right text-xs text-text-muted mt-1.5">
                      {t.targetHours}h target
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState 
            icon={Target}
            title="Track your progress"
            description="Add topics to start tracking your study hours and progress towards goals."
            actionLabel="Add First Topic"
            onAction={() => window.location.href = '/topics'}
          />
        )}
      </Card>
    </div>
  )
}

function DashboardSkeleton({ greeting }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading font-bold text-2xl text-text-primary">{greeting}</h1>
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Skeleton className="h-10 w-40 rounded-xl" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} className="h-[120px]" />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 h-[300px] flex flex-col p-6">
          <Skeleton className="h-6 w-48 mb-6" />
          <Skeleton className="w-full flex-1 rounded-xl" />
        </Card>
        <Card className="h-[300px] flex flex-col p-6">
          <Skeleton className="h-6 w-32 mb-6" />
          <Skeleton className="w-40 h-40 rounded-full mx-auto mb-6" />
          <div className="space-y-3 mt-auto">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <Skeleton className="h-6 w-40 mb-6" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} className="h-[140px]" />
          ))}
        </div>
      </Card>
    </div>
  )
}
