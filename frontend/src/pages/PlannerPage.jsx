import React, { useEffect, useState } from 'react'
import { blocksAPI, topicsAPI } from '../utils/api.js'
import { format, addDays, subDays, startOfWeek, isToday, isSameDay } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus, Check, Trash2, Clock, Calendar, X, ListTodo } from 'lucide-react'
import { Card, PageHeader, Button, Modal, Input, Select, ColorPicker, Badge, SkeletonCard, EmptyState } from '../components/ui'
import toast from 'react-hot-toast'

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6)
const COLORS = ['#4F46E5','#0EA5E9','#F59E0B','#10B981','#EF4444','#8B5CF6','#EC4899']

export default function PlannerPage() {
  const [date, setDate]         = useState(new Date())
  const [blocks, setBlocks]     = useState([])
  const [topics, setTopics]     = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ title:'', topicId:'', startTime:'09:00', endTime:'10:00', color:'#4F46E5' })
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  
  const dateStr = format(date, 'yyyy-MM-dd')

  useEffect(() => { 
    topicsAPI.getAll().then(r => setTopics(r.topics)).catch(() => {}) 
  }, [])

  useEffect(() => {
    setLoading(true)
    blocksAPI.getByDate(dateStr)
      .then(r => setBlocks(r.blocks))
      .catch(() => toast.error('Failed to load planner'))
      .finally(() => setLoading(false))
  }, [dateStr])

  const openFormAt = (hour) => {
    const h = String(hour).padStart(2,'0')
    const h2 = String(hour+1).padStart(2,'0')
    setForm({ title:'', topicId:'', startTime:`${h}:00`, endTime:`${h2}:00`, color:'#4F46E5' })
    setShowForm(true)
  }

  const addBlock = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const start = new Date(`${dateStr}T${form.startTime}`)
      const end   = new Date(`${dateStr}T${form.endTime}`)
      if (end <= start) {
        toast.error('End time must be after start')
        setSaving(false)
        return
      }
      const r = await blocksAPI.create({ ...form, date: dateStr, startTime: start, endTime: end })
      setBlocks(bs => [...bs, r.block].sort((a,b) => new Date(a.startTime)-new Date(b.startTime)))
      setShowForm(false)
      toast.success('Block added!')
    } catch { toast.error('Failed to add block') }
    finally { setSaving(false) }
  }

  const completeBlock = async (id, e) => {
    if (e) e.stopPropagation()
    try {
      const r = await blocksAPI.complete(id)
      setBlocks(bs => bs.map(b => b._id === id ? r.block : b))
      toast.success('Task completed!')
    } catch {}
  }

  const deleteBlock = async (id, e) => {
    if (e) e.stopPropagation()
    try {
      await blocksAPI.delete(id)
      setBlocks(bs => bs.filter(b => b._id !== id))
    } catch {}
  }

  const weekStart = startOfWeek(date, { weekStartsOn: 1 })
  const weekDays  = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const completedCount = blocks.filter(b => b.isCompleted).length
  const totalMins = blocks.reduce((s, b) => s + (new Date(b.endTime)-new Date(b.startTime))/60000, 0)
  
  const progressPct = blocks.length > 0 ? Math.round((completedCount / blocks.length) * 100) : 0

  if (loading && blocks.length === 0) return <PlannerSkeleton />

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Day Planner"
        description="Organize your study sessions and track your daily tasks."
        action={
          <div className="flex gap-2">
            <Button onClick={() => setShowForm(true)} leftIcon={<Plus size={18} />}>
              Add Block
            </Button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column - Calendar & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-border/50">
              <button onClick={() => setDate(d => subDays(d,7))} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-hover text-text-secondary transition-colors"><ChevronLeft size={18}/></button>
              <span className="font-heading font-semibold text-text-primary uppercase tracking-wider text-sm">{format(date,'MMMM yyyy')}</span>
              <button onClick={() => setDate(d => addDays(d,7))} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-hover text-text-secondary transition-colors"><ChevronRight size={18}/></button>
            </div>
            
            <div className="grid grid-cols-7 gap-1.5">
              {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => (
                <div key={d} className="text-center text-text-muted text-[10px] font-bold uppercase tracking-wider mb-2">{d}</div>
              ))}
              {weekDays.map(d => {
                const isTodayDay = isToday(d)
                const isSelectedDay = isSameDay(d, date)
                
                return (
                  <button key={d.toString()} onClick={() => setDate(d)}
                    className={`
                      relative w-full aspect-square rounded-xl text-sm font-semibold transition-all duration-200 flex flex-col items-center justify-center
                      ${isSelectedDay 
                        ? 'bg-primary text-white shadow-glow scale-105 z-10' 
                        : isTodayDay 
                          ? 'bg-primary/10 text-primary border border-primary/30' 
                          : 'text-text-secondary hover:bg-surface-hover border border-transparent'
                      }
                    `}
                  >
                    {format(d,'d')}
                    {isTodayDay && !isSelectedDay && <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />}
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Daily Stats */}
          <Card className="p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-heading font-semibold text-text-primary mb-4 flex items-center gap-2">
              <ListTodo size={18} className="text-secondary" /> Daily Progress
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span className="text-text-secondary">Completion</span>
                  <span className={progressPct === 100 ? 'text-success' : 'text-primary'}>{progressPct}%</span>
                </div>
                <div className="w-full bg-bg-secondary rounded-full h-2.5 overflow-hidden border border-border/50">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${progressPct === 100 ? 'bg-success' : 'bg-primary'}`}
                    style={{ width: `${progressPct}%`, boxShadow: `0 0 10px ${progressPct === 100 ? 'rgba(16, 185, 129, 0.5)' : 'rgba(79, 70, 229, 0.5)'}` }} 
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-bg-secondary rounded-xl p-3 border border-border/50 text-center">
                  <p className="font-bold text-2xl text-text-primary">{completedCount}<span className="text-text-muted text-sm font-medium">/{blocks.length}</span></p>
                  <p className="text-xs text-text-muted mt-0.5">Tasks Done</p>
                </div>
                <div className="bg-bg-secondary rounded-xl p-3 border border-border/50 text-center">
                  <p className="font-bold text-2xl text-text-primary">{(totalMins/60).toFixed(1)}<span className="text-text-muted text-sm font-medium">h</span></p>
                  <p className="text-xs text-text-muted mt-0.5">Planned</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Time Grid */}
        <Card className="p-6 lg:col-span-8 flex flex-col h-[600px] animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50 shrink-0">
            <h2 className="font-heading font-semibold text-text-primary flex items-center gap-2">
              <Clock size={18} className="text-primary"/> 
              {isToday(date) ? 'Today' : format(date,'EEEE, MMMM d')}
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2 relative">
            {/* Current time indicator line if today */}
            {isToday(date) && (
              <div 
                className="absolute left-16 right-0 border-t-2 border-accent z-10 pointer-events-none"
                style={{ 
                  top: `${Math.max(0, (new Date().getHours() + new Date().getMinutes()/60 - HOURS[0]) * 80)}px`,
                  boxShadow: '0 0 8px rgba(245, 158, 11, 0.5)'
                }}
              >
                <div className="absolute -left-2 -top-1.5 w-3 h-3 rounded-full bg-accent" />
              </div>
            )}
            
            <div className="space-y-0 relative">
              {HOURS.map(hour => {
                const hourBlocks = blocks.filter(b => new Date(b.startTime).getHours() === hour)
                return (
                  <div key={hour} className="flex min-h-[80px] group/hour relative">
                    <div className="w-16 flex-shrink-0 text-right pr-4 pt-1 -mt-2">
                      <span className="text-text-muted text-[11px] font-medium">{String(hour).padStart(2,'0')}:00</span>
                    </div>
                    <div className="flex-1 border-t border-border/40 relative">
                      {hourBlocks.length === 0 ? (
                        <div onClick={() => openFormAt(hour)}
                          className="absolute inset-x-0 inset-y-1 rounded-xl border-2 border-dashed border-transparent hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer flex items-center justify-center opacity-0 group-hover/hour:opacity-100 z-0 mx-2">
                          <Plus size={16} className="text-primary/70" />
                          <span className="text-xs font-medium text-primary/70 ml-1">Add Task</span>
                        </div>
                      ) : (
                        <div className="absolute inset-x-0 top-1 bottom-0 z-10 mx-2 flex gap-1">
                          {hourBlocks.map(block => {
                            const startMin = new Date(block.startTime).getMinutes()
                            const endMin = new Date(block.endTime).getMinutes()
                            const duration = ((new Date(block.endTime) - new Date(block.startTime)) / 60000)
                            
                            // Height proportional to duration (min 40px)
                            const height = Math.max(40, (duration / 60) * 80 - 4)
                            const topOffset = (startMin / 60) * 80
                            
                            return (
                              <div key={block._id}
                                className={`
                                  flex-1 relative rounded-xl p-3 border transition-all duration-300 group/block overflow-hidden flex flex-col justify-between
                                  ${block.isCompleted 
                                    ? 'bg-bg-secondary/80 border-border opacity-70' 
                                    : 'bg-surface shadow-sm hover:shadow-md'}
                                `}
                                style={{ 
                                  height: `${height}px`,
                                  marginTop: `${topOffset}px`,
                                  borderLeftColor: block.isCompleted ? 'var(--color-border)' : block.color, 
                                  borderLeftWidth: 4,
                                  borderTopColor: block.isCompleted ? '' : `${block.color}30`,
                                  borderRightColor: block.isCompleted ? '' : `${block.color}30`,
                                  borderBottomColor: block.isCompleted ? '' : `${block.color}30`,
                                }}
                              >
                                {/* Background tint */}
                                {!block.isCompleted && (
                                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundColor: block.color }} />
                                )}
                                
                                <div className="flex justify-between items-start z-10">
                                  <div className="min-w-0 pr-2">
                                    <p className={`font-semibold text-sm truncate ${block.isCompleted ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                                      {block.title}
                                    </p>
                                    <p className="text-text-muted text-[11px] font-medium mt-0.5 flex items-center gap-1">
                                      <Clock size={10} />
                                      {format(new Date(block.startTime),'HH:mm')} – {format(new Date(block.endTime),'HH:mm')}
                                    </p>
                                  </div>
                                  
                                  <div className="flex gap-1 shrink-0 bg-surface/90 backdrop-blur rounded-lg p-0.5 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                    {!block.isCompleted && (
                                      <button onClick={(e) => completeBlock(block._id, e)} className="p-1.5 rounded hover:bg-success/10 hover:text-success text-text-muted transition-colors">
                                        <Check size={14}/>
                                      </button>
                                    )}
                                    <button onClick={(e) => deleteBlock(block._id, e)} className="p-1.5 rounded hover:bg-danger/10 hover:text-danger text-text-muted transition-colors">
                                      <Trash2 size={14}/>
                                    </button>
                                  </div>
                                </div>
                                
                                {block.isCompleted && (
                                  <div className="absolute bottom-2 right-3 z-10">
                                    <div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center">
                                      <Check size={12} className="text-success"/>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={showForm} 
        onClose={() => setShowForm(false)} 
        title="Add Time Block"
        size="sm"
        footer={
          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={addBlock} isLoading={saving}>Add Block</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input 
            label="Title *" 
            placeholder="e.g. Study Chapter 3" 
            required
            value={form.title} 
            onChange={e => setForm(f=>({...f,title:e.target.value}))} 
          />
          
          <Select 
            label="Related Topic"
            value={form.topicId}
            onChange={e => setForm(f=>({...f,topicId:e.target.value}))}
            options={[
              { value: '', label: 'No topic' },
              ...topics.map(t => ({ value: t._id, label: t.name }))
            ]}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Start Time</label>
              <input type="time" className="input w-full" value={form.startTime}
                onChange={e => setForm(f=>({...f,startTime:e.target.value}))} required />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">End Time</label>
              <input type="time" className="input w-full" value={form.endTime}
                onChange={e => setForm(f=>({...f,endTime:e.target.value}))} required />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Color</label>
            <ColorPicker selectedColor={form.color} onSelect={c => setForm(f=>({...f,color:c}))} colors={COLORS} />
          </div>
        </div>
      </Modal>
    </div>
  )
}

function PlannerSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <SkeletonCard className="h-8 w-48 mb-2" />
          <SkeletonCard className="h-4 w-64" />
        </div>
        <SkeletonCard className="h-10 w-32" />
      </div>
      
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <SkeletonCard className="h-64" />
          <SkeletonCard className="h-40" />
        </div>
        <SkeletonCard className="lg:col-span-8 h-[600px]" />
      </div>
    </div>
  )
}
