import React, { useEffect, useState } from 'react'
import { topicsAPI, revisionsAPI } from '../utils/api.js'
import { Plus, Trash2, RefreshCw, Layers, FolderPlus, FilePlus, ChevronDown, ChevronRight, Clock, Target, Info } from 'lucide-react'
import { Card, PageHeader, Button, Badge, Modal, Input, ColorPicker, IconPicker, ProgressBar, EmptyState, SkeletonCard } from '../components/ui'
import toast from 'react-hot-toast'

const ICONS  = ['📚','🔬','💻','🎨','🎵','🌍','✏️','🧮','⚗️','🏛️','💡','🧠','📐','🎯','🚀','🎸']
const COLORS = ['#4F46E5','#0EA5E9','#F59E0B','#10B981','#EF4444','#8B5CF6','#EC4899','#14B8A6']
const LEVELS = ['beginner','intermediate','advanced','mastered']
const LEVEL_COLOR = { beginner:'secondary', intermediate:'accent', advanced:'warning', mastered:'success' }
const MT_ICONS = ['📖','📝','🔧','🎓','📊','🧪','🗂️','⚙️']

const formatHrs = (h) => {
  if (!h) return '0.0'
  return h > 0 && h < 0.1 ? '<0.1' : h.toFixed(1)
}

export default function TopicsPage() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState({})
  const [expandedMT, setExpandedMT] = useState({})

  // Modal states
  const [modal, setModal] = useState(null) // 'skill' | 'mainTopic' | 'subTopic'
  const [modalCtx, setModalCtx] = useState({}) // { skillId, mtId }
  const [saving, setSaving] = useState(false)

  // Forms
  const [skillForm, setSkillForm] = useState({ name:'', description:'', targetHours:100, color:COLORS[0], icon:ICONS[0] })
  const [mtForm, setMtForm] = useState({ name:'', description:'', targetHours:50, icon:MT_ICONS[0] })
  const [stForm, setStForm] = useState({ name:'', description:'', targetHours:10 })

  useEffect(() => {
    topicsAPI.getAll()
      .then(r => setSkills(r.topics))
      .catch(() => toast.error('Failed to load skills'))
      .finally(() => setLoading(false))
  }, [])

  const toggle = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }))
  const toggleMT = (id) => setExpandedMT(p => ({ ...p, [id]: !p[id] }))

  const openModal = (type, ctx = {}) => { setModal(type); setModalCtx(ctx) }
  const closeModal = () => { setModal(null); setModalCtx({}); setSkillForm({ name:'', description:'', targetHours:100, color:COLORS[0], icon:ICONS[0] }); setMtForm({ name:'', description:'', targetHours:50, icon:MT_ICONS[0] }); setStForm({ name:'', description:'', targetHours:10 }) }

  /* ── CRUD ── */
  const addSkill = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const r = await topicsAPI.create(skillForm)
      setSkills(s => [r.topic, ...s]); closeModal(); toast.success('Skill created!')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const deleteSkill = async (id) => {
    if (!window.confirm('Delete this skill and all its topics?')) return
    try { await topicsAPI.delete(id); setSkills(s => s.filter(x => x._id !== id)); toast.success('Deleted') } catch { toast.error('Failed') }
  }

  const addMainTopic = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const r = await topicsAPI.addMainTopic(modalCtx.skillId, mtForm)
      setSkills(s => s.map(x => x._id === modalCtx.skillId ? r.topic : x))
      setExpanded(p => ({ ...p, [modalCtx.skillId]: true }))
      closeModal(); toast.success('Main topic added!')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const deleteMainTopic = async (skillId, mtId) => {
    if (!window.confirm('Delete this main topic and all sub topics?')) return
    try {
      const r = await topicsAPI.deleteMainTopic(skillId, mtId)
      setSkills(s => s.map(x => x._id === skillId ? r.topic : x)); toast.success('Deleted')
    } catch { toast.error('Failed') }
  }

  const addSubTopic = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const r = await topicsAPI.addSubTopic(modalCtx.skillId, modalCtx.mtId, stForm)
      setSkills(s => s.map(x => x._id === modalCtx.skillId ? r.topic : x))
      setExpandedMT(p => ({ ...p, [modalCtx.mtId]: true }))
      closeModal(); toast.success('Sub topic added!')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  const deleteSubTopic = async (skillId, mtId, stId) => {
    if (!window.confirm('Delete this sub topic?')) return
    try {
      const r = await topicsAPI.deleteSubTopic(skillId, mtId, stId)
      setSkills(s => s.map(x => x._id === skillId ? r.topic : x)); toast.success('Deleted')
    } catch { toast.error('Failed') }
  }

  const scheduleRevision = async (id) => {
    try { await revisionsAPI.schedule(id); toast.success('Revision scheduled!') } catch { toast.error('Failed') }
  }

  if (loading) return <TopicsSkeleton />

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Skills & Topics"
        description="Organize your learning: Skill → Main Topics → Sub Topics"
        action={
          <Button onClick={() => openModal('skill')} leftIcon={<Plus size={18} />}>
            Add Skill
          </Button>
        }
      />

      {skills.length === 0 ? (
        <EmptyState 
          icon={Layers}
          title="No skills yet"
          description="Create your first skill to start organizing topics and tracking your progress."
          actionLabel="Create First Skill"
          onAction={() => openModal('skill')}
          className="bg-surface border border-border rounded-2xl"
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {skills.map((skill, i) => (
            <SkillCard 
              key={skill._id} 
              skill={skill} 
              expanded={expanded[skill._id]} 
              toggle={toggle} 
              expandedMT={expandedMT} 
              toggleMT={toggleMT} 
              onDelete={() => deleteSkill(skill._id)} 
              onAddMT={() => openModal('mainTopic', { skillId: skill._id })} 
              onDeleteMT={(mtId) => deleteMainTopic(skill._id, mtId)} 
              onAddST={(mtId) => openModal('subTopic', { skillId: skill._id, mtId })} 
              onDeleteST={(mtId, stId) => deleteSubTopic(skill._id, mtId, stId)} 
              onRevision={() => scheduleRevision(skill._id)} 
              index={i}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <Modal 
        isOpen={modal === 'skill'} 
        onClose={closeModal} 
        title="New Skill" 
        size="md"
        footer={
          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={closeModal}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={addSkill} isLoading={saving} leftIcon={<Plus size={18} />}>
              Create Skill
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <Input label="Skill Name *" placeholder="e.g. JavaScript, Piano..." value={skillForm.name} onChange={e => setSkillForm(f => ({...f, name:e.target.value}))} required />
          <Input label="Description" placeholder="Brief description..." value={skillForm.description} onChange={e => setSkillForm(f => ({...f, description:e.target.value}))} />
          <HourPicker label="Target Study Hours" value={skillForm.targetHours} onChange={v => setSkillForm(f => ({...f, targetHours:v}))} options={[100,500,1000,10000]} />
          
          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Icon</label>
            <div className="flex flex-wrap gap-2 p-3 bg-bg-secondary border border-border rounded-xl">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setSkillForm(f => ({...f, icon:ic}))}
                  className={`w-10 h-10 rounded-xl text-xl border transition-all ${skillForm.icon === ic ? 'border-primary bg-primary/10 shadow-sm scale-110' : 'border-transparent hover:bg-surface-hover'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Color</label>
            <ColorPicker selectedColor={skillForm.color} onSelect={v => setSkillForm(f => ({...f, color:v}))} />
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={modal === 'mainTopic'} 
        onClose={closeModal} 
        title="New Main Topic" 
        size="md"
        footer={
          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={closeModal}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={addMainTopic} isLoading={saving} leftIcon={<Plus size={18} />}>
              Create Topic
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <Input label="Main Topic Name *" placeholder="e.g. React Hooks, Chord Theory..." value={mtForm.name} onChange={e => setMtForm(f => ({...f, name:e.target.value}))} required />
          <Input label="Description" placeholder="Brief description..." value={mtForm.description} onChange={e => setMtForm(f => ({...f, description:e.target.value}))} />
          <HourPicker label="Target Study Hours" value={mtForm.targetHours} onChange={v => setMtForm(f => ({...f, targetHours:v}))} options={[10,25,50,100]} />
          
          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Icon</label>
            <div className="flex flex-wrap gap-2 p-3 bg-bg-secondary border border-border rounded-xl">
              {MT_ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setMtForm(f => ({...f, icon:ic}))}
                  className={`w-10 h-10 rounded-xl text-xl border transition-all ${mtForm.icon === ic ? 'border-primary bg-primary/10 shadow-sm scale-110' : 'border-transparent hover:bg-surface-hover'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={modal === 'subTopic'} 
        onClose={closeModal} 
        title="New Sub Topic" 
        size="md"
        footer={
          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={closeModal}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={addSubTopic} isLoading={saving} leftIcon={<Plus size={18} />}>
              Create Sub Topic
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <Input label="Sub Topic Name *" placeholder="e.g. useState, Major Chords..." value={stForm.name} onChange={e => setStForm(f => ({...f, name:e.target.value}))} required />
          <Input label="Description" placeholder="Brief description..." value={stForm.description} onChange={e => setStForm(f => ({...f, description:e.target.value}))} />
          <HourPicker label="Target Study Hours" value={stForm.targetHours} onChange={v => setStForm(f => ({...f, targetHours:v}))} options={[5,10,20,50]} />
        </div>
      </Modal>
    </div>
  )
}

/* ═══════════════════════════════════════════
   SKILL CARD
   ═══════════════════════════════════════════ */
function SkillCard({ skill, expanded, toggle, expandedMT, toggleMT, onDelete, onAddMT, onDeleteMT, onAddST, onDeleteST, onRevision, index }) {
  const pct = skill.targetHours > 0 ? Math.min(100, Math.round((skill.totalHours / skill.targetHours) * 100)) : 0
  const mtCount = skill.mainTopics?.length || 0

  return (
    <Card 
      variant="hoverable" 
      className="p-5 overflow-hidden flex flex-col transition-all duration-300 animate-fade-in-up"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Skill Header */}
      <div className="flex items-start gap-4 cursor-pointer mb-5" onClick={() => toggle(skill._id)}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm border border-border/50" style={{ background: skill.color + '15' }}>
          {skill.icon || '📚'}
        </div>
        
        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-heading font-bold text-lg text-text-primary truncate">{skill.name}</h3>
            <Badge variant={LEVEL_COLOR[skill.level] || 'primary'}>{skill.level}</Badge>
          </div>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-text-muted">
            <span className="flex items-center gap-1.5 bg-bg-secondary px-2 py-1 rounded-md border border-border/50">
              <Clock size={14} className="text-primary" /> 
              <span className="font-medium text-text-primary">{formatHrs(skill.totalHours)}h</span> / {skill.targetHours}h
            </span>
            <span className="flex items-center gap-1.5 bg-bg-secondary px-2 py-1 rounded-md border border-border/50">
              <Layers size={14} className="text-secondary" /> 
              <span className="font-medium text-text-primary">{mtCount}</span> topic{mtCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        
        <div className="flex gap-1 shrink-0 bg-bg-secondary rounded-xl p-1 border border-border/50" onClick={e => e.stopPropagation()}>
          <button onClick={onRevision} className="p-1.5 rounded-lg text-text-muted hover:bg-surface hover:text-primary transition-colors" title="Schedule revision"><RefreshCw size={16} /></button>
          <button onClick={() => onAddMT()} className="p-1.5 rounded-lg text-text-muted hover:bg-surface hover:text-success transition-colors" title="Add main topic"><FolderPlus size={16} /></button>
          <button onClick={onDelete} className="p-1.5 rounded-lg text-text-muted hover:bg-danger/10 hover:text-danger transition-colors" title="Delete skill"><Trash2 size={16} /></button>
        </div>
      </div>

      {skill.description && (
        <div className="mb-5 p-3 rounded-xl bg-primary/5 border border-primary/10 flex gap-2">
          <Info size={16} className="text-primary mt-0.5 shrink-0" />
          <p className="text-text-secondary text-sm leading-relaxed">{skill.description}</p>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mt-auto">
        <div className="flex justify-between text-xs font-medium mb-1.5">
          <span className="text-text-secondary">Overall Mastery</span>
          <span className="text-text-primary">{pct}%</span>
        </div>
        <div className="w-full bg-bg-tertiary rounded-full h-2.5 overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-1000 ease-out" 
            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${skill.color}, ${skill.color}dd)`, boxShadow: `0 0 10px ${skill.color}80` }} 
          />
        </div>
      </div>

      {/* Expanded: Main Topics */}
      <div 
        className={`grid transition-all duration-300 ease-in-out ${expanded ? 'grid-rows-[1fr] opacity-100 mt-5' : 'grid-rows-[0fr] opacity-0 mt-0'}`}
      >
        <div className="overflow-hidden">
          <div className="space-y-3 pt-2">
            {(!skill.mainTopics || skill.mainTopics.length === 0) ? (
              <div className="text-center py-6 bg-bg-secondary rounded-xl border border-border/50 border-dashed">
                <FolderPlus size={24} className="mx-auto mb-2 text-text-muted opacity-50" />
                <p className="text-text-muted text-sm">No main topics yet.</p>
                <Button variant="ghost" size="sm" onClick={onAddMT} className="mt-2">Add First Topic</Button>
              </div>
            ) : skill.mainTopics.map(mt => (
              <MainTopicRow key={mt._id} mt={mt} skillColor={skill.color} skillId={skill._id} expandedMT={expandedMT} toggleMT={toggleMT} onDelete={() => onDeleteMT(mt._id)} onAddST={() => onAddST(mt._id)} onDeleteST={(stId) => onDeleteST(mt._id, stId)} />
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}

/* ═══════════════════════════════════════════
   MAIN TOPIC ROW
   ═══════════════════════════════════════════ */
function MainTopicRow({ mt, skillColor, skillId, expandedMT, toggleMT, onDelete, onAddST, onDeleteST }) {
  const pct = mt.targetHours > 0 ? Math.min(100, Math.round((mt.totalHours / mt.targetHours) * 100)) : 0
  const stCount = mt.subTopics?.length || 0
  const isOpen = expandedMT[mt._id]

  return (
    <div className="rounded-xl bg-surface border border-border shadow-sm overflow-hidden transition-all duration-200">
      <div className={`flex items-center gap-3 cursor-pointer p-3 ${isOpen ? 'bg-bg-secondary' : 'hover:bg-bg-secondary'}`} onClick={() => toggleMT(mt._id)}>
        <div className="flex items-center justify-center w-6 h-6 rounded-md bg-surface border border-border shadow-sm shrink-0">
          {isOpen ? <ChevronDown size={14} className="text-text-secondary" /> : <ChevronRight size={14} className="text-text-secondary" />}
        </div>
        <span className="text-xl shrink-0 drop-shadow-sm">{mt.icon || '📖'}</span>
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-text-primary text-sm">{mt.name}</span>
          <div className="flex items-center gap-3 text-xs text-text-muted mt-0.5">
            <span className="flex items-center"><Clock size={12} className="mr-1" />{formatHrs(mt.totalHours)}h / {mt.targetHours}h</span>
            <span className="flex items-center"><Target size={12} className="mr-1" />{pct}%</span>
            <span className="flex items-center"><Layers size={12} className="mr-1" />{stCount} sub</span>
          </div>
        </div>
        <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          <button onClick={onAddST} className="p-1.5 rounded-lg text-text-muted hover:bg-success/10 hover:text-success transition-colors" title="Add sub topic"><FilePlus size={14} /></button>
          <button onClick={onDelete} className="p-1.5 rounded-lg text-text-muted hover:bg-danger/10 hover:text-danger transition-colors" title="Delete"><Trash2 size={14} /></button>
        </div>
      </div>
      
      {/* MT progress */}
      <div className="h-1 bg-bg-tertiary">
        <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, background: skillColor || 'var(--color-primary)' }} />
      </div>
      
      {/* Sub Topics */}
      <div className={`grid transition-all duration-300 ease-in-out bg-bg-secondary ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="p-3 space-y-1.5">
            {(!mt.subTopics || mt.subTopics.length === 0) ? (
              <div className="text-center py-3 bg-surface rounded-lg border border-border/50 border-dashed">
                <p className="text-text-muted text-xs">No sub topics yet.</p>
              </div>
            ) : mt.subTopics.map(st => (
              <SubTopicRow key={st._id} st={st} skillColor={skillColor} onDelete={() => onDeleteST(st._id)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   SUB TOPIC ROW
   ═══════════════════════════════════════════ */
function SubTopicRow({ st, skillColor, onDelete }) {
  const pct = st.targetHours > 0 ? Math.min(100, Math.round((st.totalHours / st.targetHours) * 100)) : 0
  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg bg-surface border border-border/50 hover:border-border hover:shadow-xs group transition-all">
      <div className="w-2 h-2 rounded-full shrink-0 shadow-sm" style={{ background: skillColor || 'var(--color-primary)' }} />
      <span className="text-sm font-medium text-text-primary flex-1 truncate">{st.name}</span>
      
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs text-text-muted whitespace-nowrap bg-bg-secondary px-1.5 py-0.5 rounded flex items-center gap-1">
          <Clock size={12} />
          <span className="font-medium text-text-primary">{formatHrs(st.totalHours)}</span>/{st.targetHours}h
        </span>
        
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-16 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: skillColor || 'var(--color-primary)' }} />
          </div>
          <span className="text-xs font-medium text-text-secondary w-8 text-right">{pct}%</span>
        </div>
        
        <button onClick={onDelete} className="p-1 rounded text-text-muted opacity-0 group-hover:opacity-100 hover:bg-danger/10 hover:text-danger transition-all" title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */
function HourPicker({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-sm font-medium text-text-secondary mb-1.5 block">{label}</label>
      <div className="flex gap-2 flex-wrap">
        {options.map(h => (
          <button key={h} type="button" onClick={() => onChange(h)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${value === h ? 'bg-primary/10 border-primary text-primary shadow-sm scale-105' : 'bg-surface border-border text-text-muted hover:text-text-primary hover:bg-surface-hover'}`}>
            {h}h
          </button>
        ))}
        <div className="relative">
          <input 
            type="number" 
            className="input w-24 py-2 pl-3 pr-6 font-medium text-sm border-border bg-surface" 
            placeholder="Custom" 
            min={1}
            value={!options.includes(value) ? value : ''} 
            onChange={e => onChange(+e.target.value)} 
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted text-sm pointer-events-none">h</span>
        </div>
      </div>
    </div>
  )
}

function TopicsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="h-8 w-48 bg-surface-hover animate-pulse rounded-lg mb-2"></div>
          <div className="h-4 w-64 bg-surface-hover animate-pulse rounded-lg"></div>
        </div>
        <div className="h-10 w-32 bg-surface-hover animate-pulse rounded-xl"></div>
      </div>
      
      <div className="grid lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => (
          <SkeletonCard key={i} className="h-48" />
        ))}
      </div>
    </div>
  )
}
