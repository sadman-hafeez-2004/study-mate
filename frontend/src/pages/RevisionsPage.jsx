import React, { useEffect, useState } from 'react'
import { revisionsAPI } from '../utils/api.js'
import { format } from 'date-fns'
import { RefreshCw, CheckCircle, AlertCircle, Calendar, Star, Clock, Brain } from 'lucide-react'
import { Card, PageHeader, Badge, Tabs, Button, EmptyState, SkeletonCard } from '../components/ui'
import toast from 'react-hot-toast'

const QUALITY = [
  { v:0, label:'Blackout', color:'danger' },
  { v:1, label:'Wrong',    color:'danger' },
  { v:2, label:'Hard',     color:'warning' },
  { v:3, label:'Okay',     color:'primary' },
  { v:4, label:'Good',     color:'success' },
  { v:5, label:'Perfect',  color:'success' },
]

export default function RevisionsPage() {
  const [due, setDue]         = useState([])
  const [all, setAll]         = useState([])
  const [tab, setTab]         = useState('due')
  const [reviewing, setReview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([revisionsAPI.getDue(), revisionsAPI.getAll()])
      .then(([d,a]) => { setDue(d.revisions); setAll(a.revisions) })
      .catch(() => toast.error('Failed to load revisions'))
      .finally(() => setLoading(false))
  }, [])

  const complete = async (id, quality) => {
    try {
      const r = await revisionsAPI.complete(id, quality)
      setDue(ds => ds.filter(d => d._id !== id))
      setAll(as => as.map(a => a._id === id ? r.revision : a))
      setReview(null)
      toast.success(`Next review in ${r.revision.intervalDays} day${r.revision.intervalDays>1?'s':''}`)
    } catch { toast.error('Failed to save review') }
  }

  const items = tab === 'due' ? due : all

  if (loading) return <RevisionsSkeleton />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Spaced Repetition"
        description="Review your study topics using the SM-2 algorithm to ensure long-term retention."
      />

      <div className="grid grid-cols-3 gap-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <Card className="p-5 text-center flex flex-col items-center justify-center">
          <p className="font-heading font-bold text-4xl text-danger mb-1">{due.length}</p>
          <p className="text-text-muted text-sm font-medium">Due Today</p>
        </Card>
        <Card className="p-5 text-center flex flex-col items-center justify-center">
          <p className="font-heading font-bold text-4xl text-primary mb-1">{all.length}</p>
          <p className="text-text-muted text-sm font-medium">Total Tracked</p>
        </Card>
        <Card className="p-5 text-center flex flex-col items-center justify-center">
          <p className="font-heading font-bold text-4xl text-success mb-1">
            {all.filter(r=>r.repetitions>3).length}
          </p>
          <p className="text-text-muted text-sm font-medium">Well Learned</p>
        </Card>
      </div>

      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <Tabs 
          tabs={[
            { 
              id: 'due', 
              label: (
                <div className="flex items-center gap-2">
                  Due Now 
                  {due.length > 0 && <span className="bg-danger text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{due.length}</span>}
                </div>
              )
            },
            { id: 'all', label: 'All Revisions' }
          ]}
          activeTab={tab}
          onChange={setTab}
        />
      </div>

      <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        {items.length === 0 ? (
          <Card className="py-16">
            <EmptyState 
              icon={tab === 'due' ? CheckCircle : Brain}
              title={tab === 'due' ? 'All caught up! 🎉' : 'No revisions scheduled'}
              description={tab === 'due' ? 'No topics due right now — great work!' : 'Schedule revisions from the Topics page to start building long-term memory.'}
              className="bg-transparent border-0 shadow-none p-0"
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map(rev => {
              const topic    = rev.topicId || {}
              const isOverdue= new Date(rev.dueDate) < new Date() && rev.status !== 'completed'
              const isReviewing = reviewing === rev._id
              
              return (
                <Card key={rev._id} className={`p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all duration-300
                  ${isReviewing ? 'border-primary shadow-[0_0_15px_rgba(79,70,229,0.1)] ring-1 ring-primary/20 bg-bg' : 'hover:border-border-light'}`}>
                  
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: (topic.color||'var(--color-primary)')+'15' }}>
                    {topic.icon||'📚'}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <p className="font-semibold text-text-primary text-base">{rev.topicName||topic.name}</p>
                      {isOverdue && (
                        <Badge variant="danger" size="sm" icon={<AlertCircle size={10} className="fill-current"/>}>
                          Overdue
                        </Badge>
                      )}
                      {rev.status==='completed' && (
                        <Badge variant="success" size="sm" icon={<CheckCircle size={10} className="fill-current"/>}>
                          Done
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-x-4 gap-y-1 mt-1 flex-wrap">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted bg-bg-secondary px-2 py-1 rounded border border-border/50">
                        <Calendar size={12} className="text-text-secondary"/> {format(new Date(rev.dueDate),'MMM d, yyyy')}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted bg-bg-secondary px-2 py-1 rounded border border-border/50">
                        <Star size={12} className="text-warning"/> {rev.repetitions} reviews
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted bg-bg-secondary px-2 py-1 rounded border border-border/50">
                        <Clock size={12} className="text-secondary"/> Every {rev.intervalDays||1}d
                      </span>
                    </div>
                  </div>

                  {isReviewing ? (
                    <div className="flex flex-col gap-2 w-full sm:w-auto mt-3 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-border/50">
                      <p className="text-xs font-medium text-text-secondary mb-1 text-center sm:text-left">How well did you remember this?</p>
                      <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                        {QUALITY.map(q => (
                          <Badge 
                            key={q.v} 
                            variant={q.color} 
                            className="cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                            onClick={() => complete(rev._id, q.v)}
                          >
                            <span className="font-bold mr-1 opacity-60">{q.v}</span> {q.label}
                          </Badge>
                        ))}
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setReview(null)} className="mt-1">
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    rev.status !== 'completed' && (
                      <Button onClick={() => setReview(rev._id)} leftIcon={<Brain size={16} />} className="sm:w-32 mt-2 sm:mt-0 flex-shrink-0">
                        Review Now
                      </Button>
                    )
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function RevisionsSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-6">
        <SkeletonCard className="h-8 w-48 mb-2" />
        <SkeletonCard className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map(i => <SkeletonCard key={i} className="h-28" />)}
      </div>
      <SkeletonCard className="h-12 w-64" />
      <div className="space-y-4">
        {[1, 2, 3, 4].map(i => <SkeletonCard key={i} className="h-24" />)}
      </div>
    </div>
  )
}
