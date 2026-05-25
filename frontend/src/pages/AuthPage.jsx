import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import { GraduationCap, Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import { Card, Input, Button, Tabs } from '../components/ui'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const { login, register, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); clearError() }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = mode === 'login'
      ? await login(form.email, form.password)
      : await register(form.name, form.email, form.password)
    if (ok) {
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
      navigate('/')
    }
  }

  const tabOptions = [
    { id: 'login', label: 'Sign In' },
    { id: 'register', label: 'Sign Up' }
  ];

  return (
    <div className="min-h-screen bg-bg relative flex items-center justify-center p-4 overflow-hidden">
      {/* Premium Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full mix-blend-multiply filter blur-[128px] animate-float opacity-50 dark:opacity-20" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full mix-blend-multiply filter blur-[128px] animate-float opacity-50 dark:opacity-20" style={{ animationDelay: '1s' }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center shadow-glow mx-auto mb-5 relative">
            <div className="absolute inset-0 bg-white/20 rounded-2xl blur-sm" />
            <GraduationCap size={32} className="text-white relative z-10" />
          </div>
          <h1 className="font-heading font-bold text-3xl text-text-primary tracking-tight">StudyMate</h1>
          <p className="text-text-muted mt-2 text-sm max-w-[250px] mx-auto">Master any subject. Track every hour.</p>
        </div>

        <Card variant="glass" className="p-6 sm:p-8 animate-scale-in">
          {/* Tabs */}
          <Tabs 
            tabs={tabOptions} 
            activeTab={mode} 
            onChange={setMode} 
            fullWidth 
            className="mb-8"
          />

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <Input
                  label="Full Name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  leftIcon={<User size={18} />}
                  required
                />
              </div>
            )}
            
            <div className="animate-fade-in-up" style={{ animationDelay: mode === 'register' ? '0.2s' : '0.1s' }}>
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                leftIcon={<Mail size={18} />}
                required
              />
            </div>
            
            <div className="animate-fade-in-up" style={{ animationDelay: mode === 'register' ? '0.3s' : '0.2s' }}>
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                leftIcon={<Lock size={18} />}
                rightIcon={
                  <button 
                    type="button" 
                    onClick={() => setShowPass(!showPass)}
                    className="hover:text-text-primary transition-colors focus:outline-none"
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="animate-fade-in-up">
                <p className="text-danger text-sm bg-danger/10 border border-danger/20 px-3 py-2.5 rounded-xl flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
                  {error}
                </p>
              </div>
            )}

            <div className="pt-2 animate-fade-in-up" style={{ animationDelay: mode === 'register' ? '0.4s' : '0.3s' }}>
              <Button 
                type="submit" 
                variant="primary" 
                size="lg" 
                className="w-full"
                isLoading={isLoading}
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </div>
          </form>

          <p className="text-center text-text-muted text-sm mt-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button 
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-primary hover:text-primary-light font-medium transition-colors"
            >
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </Card>

        <p className="text-center text-text-muted text-xs mt-8 opacity-60">
          100h rule · 10,000h rule · Spaced repetition
        </p>
      </div>
    </div>
  )
}
