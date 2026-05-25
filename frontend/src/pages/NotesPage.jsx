import React, { useEffect, useState } from 'react'
import { notesAPI, topicsAPI } from '../utils/api.js'
import ReactMarkdown from 'react-markdown'
import { Plus, Search, Pin, PinOff, Trash2, Tag, FileText, Eye, Edit3, X, BookOpen, Clock, Hash, Check } from 'lucide-react'
import { Card, Input, Select, Button, Badge, EmptyState, SkeletonCard } from '../components/ui'
import toast from 'react-hot-toast'

export default function NotesPage() {
  const [notes, setNotes]       = useState([])
  const [topics, setTopics]     = useState([])
  const [active, setActive]     = useState(null)
  const [editing, setEditing]   = useState(false)
  const [search, setSearch]     = useState('')
  const [filterTopic, setFilterTopic] = useState('')
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [draft, setDraft]       = useState({ title: '', content: '', tags: '', topicId: '' })

  useEffect(() => {
    Promise.all([fetchNotes(), topicsAPI.getAll().then(r => setTopics(r.topics))])
      .finally(() => setLoading(false))
  }, [filterTopic])

  const fetchNotes = async () => {
    try {
      const r = await notesAPI.getAll(filterTopic ? { topicId: filterTopic } : {})
      setNotes(r.notes)
    } catch { toast.error('Failed to load notes') }
  }

  const handleSearch = async (e) => {
    const q = e.target.value
    setSearch(q)
    if (!q.trim()) return fetchNotes()
    try { const r = await notesAPI.search(q); setNotes(r.notes) } catch {}
  }

  const openNote = (note) => {
    setActive(note)
    setDraft({ title: note.title, content: note.content || '', tags: note.tags?.join(', ') || '', topicId: note.topicId || '' })
    setEditing(false)
  }

  const newNote = () => {
    setActive(null)
    setDraft({ title: '', content: '', tags: '', topicId: '' })
    setEditing(true)
  }

  const saveNote = async () => {
    if (!draft.title.trim()) return toast.error('Title is required')
    setSaving(true)
    try {
      const payload = {
        title:   draft.title,
        content: draft.content,
        tags:    draft.tags.split(',').map(t => t.trim()).filter(Boolean),
        topicId: draft.topicId || undefined,
      }
      if (active) {
        const r = await notesAPI.update(active._id, payload)
        setNotes(ns => ns.map(n => n._id === active._id ? r.note : n))
        setActive(r.note)
      } else {
        const r = await notesAPI.create(payload)
        setNotes(ns => [r.note, ...ns])
        setActive(r.note)
      }
      setEditing(false)
      toast.success('Saved!')
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const togglePin = async (note, e) => {
    e.stopPropagation()
    try {
      const r = await notesAPI.update(note._id, { isPinned: !note.isPinned })
      setNotes(ns => ns.map(n => n._id === note._id ? r.note : n))
      if (active?._id === note._id) setActive(r.note)
    } catch {}
  }

  const deleteNote = async (note, e) => {
    if (e) e.stopPropagation()
    if (!window.confirm('Delete this note?')) return
    try {
      await notesAPI.delete(note._id)
      setNotes(ns => ns.filter(n => n._id !== note._id))
      if (active?._id === note._id) { setActive(null); setEditing(false) }
      toast.success('Deleted')
    } catch { toast.error('Failed to delete') }
  }

  const allTags = [...new Set(notes.flatMap(n => n.tags || []))]
  
  if (loading) return <NotesSkeleton />

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      {/* Sidebar List */}
      <div className="w-full md:w-80 flex flex-col gap-4 flex-shrink-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex gap-2">
          <Input 
            placeholder="Search notes..."
            value={search} 
            onChange={handleSearch}
            leftIcon={<Search size={16} />}
            className="flex-1"
          />
          <Button onClick={newNote} variant="primary" className="px-3" title="New Note">
            <Plus size={18} />
          </Button>
        </div>

        <Select 
          value={filterTopic}
          onChange={e => setFilterTopic(e.target.value)}
          options={[
            { value: '', label: 'All Topics' },
            ...topics.map(t => ({ value: t._id, label: t.name }))
          ]}
        />

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1">
            {allTags.slice(0, 8).map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface border border-border text-xs text-text-muted hover:text-text-primary hover:border-border-light cursor-pointer transition-colors">
                <Hash size={10} />{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar pb-2">
          {notes.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-border/50 rounded-2xl bg-surface/50">
              <FileText size={32} className="mx-auto mb-3 text-text-muted opacity-40" />
              <p className="text-sm font-medium text-text-primary mb-1">No notes found</p>
              <button onClick={newNote} className="text-primary text-xs hover:underline font-medium">
                Create first note →
              </button>
            </div>
          ) : notes.map(note => (
            <div 
              key={note._id} 
              onClick={() => openNote(note)}
              className={`
                group cursor-pointer p-4 rounded-xl border transition-all duration-200
                ${active?._id === note._id 
                  ? 'bg-primary/5 border-primary/30 shadow-[0_0_15px_rgba(79,70,229,0.05)]' 
                  : 'bg-surface border-border hover:border-border-light hover:shadow-soft hover:-translate-y-0.5'}
              `}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <p className={`font-semibold text-sm line-clamp-1 flex-1 ${active?._id === note._id ? 'text-primary' : 'text-text-primary'}`}>
                  {note.title}
                </p>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 bg-surface/80 backdrop-blur-sm rounded-lg">
                  <button 
                    onClick={e => togglePin(note, e)} 
                    className={`p-1.5 rounded hover:bg-bg-secondary transition-colors ${note.isPinned ? 'text-accent' : 'text-text-muted hover:text-text-primary'}`}
                    title={note.isPinned ? "Unpin" : "Pin"}
                  >
                    {note.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                  </button>
                  <button 
                    onClick={e => deleteNote(note, e)}
                    className="p-1.5 rounded text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              
              <p className="text-text-secondary text-xs line-clamp-2 leading-relaxed mb-3">
                {note.content?.slice(0, 100) || 'No content...'}
              </p>
              
              <div className="flex items-center gap-1.5 flex-wrap">
                {note.isPinned && (
                  <Badge variant="accent" size="sm" icon={<Pin size={10} className="fill-current" />}>
                    Pinned
                  </Badge>
                )}
                {note.tags?.slice(0, 2).map(tag => (
                  <Badge key={tag} variant="surface" size="sm">
                    #{tag}
                  </Badge>
                ))}
                {note.tags?.length > 2 && (
                  <span className="text-[10px] text-text-muted font-medium bg-bg-secondary px-1.5 py-0.5 rounded">+{note.tags.length - 2}</span>
                )}
                <div className="flex items-center gap-1 text-[10px] font-medium text-text-muted ml-auto">
                  <Clock size={10} />
                  {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Area */}
      <Card className="p-6 flex-1 overflow-hidden flex flex-col animate-fade-in-up shadow-lg border-border" style={{ animationDelay: '0.2s' }}>
        {active || editing ? (
          <div className="flex flex-col h-full">
            {/* Editor Header */}
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-border/60">
              <input
                className="flex-1 bg-transparent text-2xl font-heading font-bold text-text-primary outline-none placeholder:text-text-muted/50 truncate"
                value={draft.title}
                onChange={e => setDraft(d => ({ ...d, title: e.target.value }))}
                placeholder="Note title..."
                readOnly={!editing}
              />
              <div className="flex gap-2 flex-shrink-0">
                {editing ? (
                  <>
                    <Button onClick={() => setEditing(false)} variant="secondary" size="sm" leftIcon={<Eye size={16} />}>
                      Preview
                    </Button>
                    <Button onClick={saveNote} isLoading={saving} size="sm" leftIcon={<Check size={16} />}>
                      Save
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => setEditing(true)} variant="secondary" size="sm" leftIcon={<Edit3 size={16} />}>
                      Edit
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Editor Metadata */}
            {editing && (
              <div className="flex flex-col sm:flex-row gap-3 py-4 border-b border-border/30 bg-bg-secondary/30 -mx-6 px-6">
                <div className="w-full sm:w-48">
                  <Select 
                    value={draft.topicId} 
                    onChange={e => setDraft(d => ({ ...d, topicId: e.target.value }))}
                    options={[
                      { value: '', label: 'No specific topic' },
                      ...topics.map(t => ({ value: t._id, label: t.name }))
                    ]}
                  />
                </div>
                <div className="flex-1">
                  <Input 
                    placeholder="Tags (comma separated)..."
                    value={draft.tags} 
                    onChange={e => setDraft(d => ({ ...d, tags: e.target.value }))}
                    leftIcon={<Tag size={16} />}
                  />
                </div>
              </div>
            )}
            
            {!editing && active && (active.tags?.length > 0 || active.topicId) && (
              <div className="flex items-center gap-3 py-3 border-b border-border/30">
                {active.topicId && topics.find(t => t._id === active.topicId) && (
                  <Badge variant="primary" icon={<BookOpen size={12} />}>
                    {topics.find(t => t._id === active.topicId).name}
                  </Badge>
                )}
                {active.tags?.map(tag => (
                  <Badge key={tag} variant="surface">#{tag}</Badge>
                ))}
              </div>
            )}

            {/* Editor Content */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar ${editing ? 'pt-4' : 'pt-6'}`}>
              {editing ? (
                <textarea
                  className="w-full h-full bg-transparent text-text-primary resize-none outline-none text-[15px] leading-relaxed font-mono custom-scrollbar placeholder:text-text-muted/40"
                  placeholder="Write your notes here... Markdown is supported.&#10;&#10;# Heading 1&#10;## Heading 2&#10;&#10;**Bold text** and *italic text*&#10;&#10;- Bullet point&#10;- Another point&#10;&#10;```js&#10;console.log('Code blocks supported!');&#10;```"
                  value={draft.content}
                  onChange={e => setDraft(d => ({ ...d, content: e.target.value }))}
                />
              ) : (
                <div className="prose-dark max-w-none pr-4 pb-8">
                  {draft.content ? (
                    <ReactMarkdown>{draft.content}</ReactMarkdown>
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center text-text-muted border-2 border-dashed border-border/50 rounded-xl bg-surface/30">
                      <Edit3 size={24} className="mb-2 opacity-50" />
                      <p className="text-sm font-medium">Empty note</p>
                      <button onClick={() => setEditing(true)} className="text-primary hover:underline text-xs mt-1">Click Edit to start writing</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center p-6">
            <EmptyState 
              icon={BookOpen}
              title="Your Study Notes"
              description="Select a note from the sidebar or create a new one. Notes support Markdown formatting, tags, and can be linked to your study topics."
              actionLabel="Create Note"
              onAction={newNote}
            />
          </div>
        )}
      </Card>
    </div>
  )
}

function NotesSkeleton() {
  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-80 flex flex-col gap-4 flex-shrink-0">
        <div className="flex gap-2">
          <SkeletonCard className="h-10 flex-1" />
          <SkeletonCard className="h-10 w-10" />
        </div>
        <SkeletonCard className="h-10" />
        <div className="space-y-3 mt-4">
          {[1, 2, 3, 4, 5].map(i => (
            <SkeletonCard key={i} className="h-28" />
          ))}
        </div>
      </div>
      <Card className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between pb-4 border-b border-border/60 mb-6">
          <SkeletonCard className="h-8 w-1/3" />
          <SkeletonCard className="h-8 w-20" />
        </div>
        <div className="space-y-4">
          <SkeletonCard className="h-4 w-full" />
          <SkeletonCard className="h-4 w-5/6" />
          <SkeletonCard className="h-4 w-4/6" />
          <SkeletonCard className="h-4 w-full mt-8" />
          <SkeletonCard className="h-4 w-full" />
        </div>
      </Card>
    </div>
  )
}
