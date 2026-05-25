import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore.js'
import { authAPI } from '../utils/api.js'
import { Settings, User, Bell, Clock, Target, Save } from 'lucide-react'
import { Card, PageHeader, Button, Badge, Toggle, Input } from '../components/ui'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const [saving, setSaving]  = useState(false)
  const [form, setForm]      = useState({
    dailyGoalHours:    user?.settings?.dailyGoalHours    ?? 4,
    pomodoroWork:      user?.settings?.pomodoroWork      ?? 25,
    pomodoroBreak:     user?.settings?.pomodoroBreak     ?? 5,
    pomodoroLongBreak: user?.settings?.pomodoroLongBreak ?? 15,
    notifications:     user?.settings?.notifications    ?? true,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    setSaving(true)
    try {
      const r = await authAPI.settings(form)
      updateUser(r.user)
      toast.success('Settings saved!')
    } catch { toast.error('Failed to save settings') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your preferences, study goals, and timer settings."
      />

      {/* Profile */}
      <Card className="p-6 space-y-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="font-heading font-semibold text-lg text-text-primary flex items-center gap-2">
          <User size={20} className="text-secondary" /> Profile
        </h2>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-3xl font-heading shadow-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-text-primary text-xl mb-0.5">{user?.name}</p>
            <p className="text-text-muted text-sm mb-3">{user?.email}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary" icon={<span>🔥</span>}>
                {user?.streak || 0} day streak
              </Badge>
              <Badge variant="success" icon={<span>⏱</span>}>
                {(user?.totalStudyHours || 0).toFixed(1)}h total
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Daily Goal */}
      <Card className="p-6 space-y-5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <h2 className="font-heading font-semibold text-lg text-text-primary flex items-center gap-2">
          <Target size={20} className="text-accent" /> Daily Study Goal
        </h2>
        <div className="bg-bg-secondary rounded-xl p-5 border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <label className="font-medium text-text-primary mb-0">Hours per day</label>
            <span className="font-heading font-bold text-primary text-xl bg-primary/10 px-3 py-1 rounded-lg">{form.dailyGoalHours}h</span>
          </div>
          <input type="range" min="1" max="12" step="0.5"
            value={form.dailyGoalHours}
            onChange={e => set('dailyGoalHours', +e.target.value)}
            className="w-full accent-primary" />
          <div className="flex justify-between text-xs font-medium text-text-muted mt-2">
            <span>1h</span><span>6h</span><span>12h</span>
          </div>
        </div>
      </Card>

      {/* Pomodoro */}
      <Card className="p-6 space-y-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="font-heading font-semibold text-lg text-text-primary flex items-center gap-2">
          <Clock size={20} className="text-primary" /> Pomodoro Timer
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: 'pomodoroWork',      label: '🍅 Work',        min: 5,  max: 90 },
            { key: 'pomodoroBreak',     label: '☕ Short Break', min: 1,  max: 30 },
            { key: 'pomodoroLongBreak', label: '💤 Long Break',  min: 5,  max: 60 },
          ].map(({ key, label, min, max }) => (
            <div key={key} className="bg-bg-secondary rounded-xl p-4 border border-border/50 flex flex-col items-center">
              <label className="text-sm font-medium text-text-secondary mb-3">{label}</label>
              <Input 
                type="number" 
                min={min} 
                max={max}
                value={form[key]}
                onChange={e => set(key, +e.target.value)}
                className="text-center font-heading font-bold text-2xl h-14 w-full"
              />
              <p className="text-text-muted text-xs mt-2 font-medium">minutes</p>
            </div>
          ))}
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-center text-sm font-medium text-primary">
          🍅 {form.pomodoroWork}m work → ☕ {form.pomodoroBreak}m break → 💤 {form.pomodoroLongBreak}m long break (every 4)
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6 space-y-5 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <h2 className="font-heading font-semibold text-lg text-text-primary flex items-center gap-2">
          <Bell size={20} className="text-warning" /> Notifications
        </h2>
        <div className="flex items-center justify-between p-4 bg-bg-secondary rounded-xl border border-border/50">
          <div>
            <p className="text-text-primary font-medium">Study Reminders</p>
            <p className="text-text-muted text-sm mt-0.5">Reminders for due revisions and daily goals</p>
          </div>
          <Toggle 
            checked={form.notifications} 
            onChange={(checked) => set('notifications', checked)} 
          />
        </div>
      </Card>

      <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <Button 
          variant="primary" 
          size="lg" 
          className="w-full text-base" 
          onClick={save} 
          isLoading={saving}
          leftIcon={<Save size={20} />}
        >
          Save Settings
        </Button>
      </div>
    </div>
  )
}
