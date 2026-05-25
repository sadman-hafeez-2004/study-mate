import React, { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { ThemeToggle } from '../ui/ThemeToggle.jsx'
import {
  LayoutDashboard, Timer, Layers, FileText,
  Calendar, TrendingUp, RefreshCw, Settings,
  LogOut, GraduationCap, Menu, ChevronLeft, ChevronRight
} from 'lucide-react'

const NAV = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/focus',     icon: Timer,           label: 'Focus'       },
  { to: '/topics',    icon: Layers,          label: 'Skills'      },
  { to: '/notes',     icon: FileText,        label: 'Notes'       },
  { to: '/planner',   icon: Calendar,        label: 'Planner'     },
  { to: '/tracker',   icon: TrendingUp,      label: 'Tracker'     },
  { to: '/revisions', icon: RefreshCw,       label: 'Revisions'   },
  { to: '/settings',  icon: Settings,        label: 'Settings'    },
]

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    // Read from local storage if available, default to false
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('studymate-sidebar-collapsed')
      return saved === 'true'
    }
    return false
  })

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleLogout = async () => { 
    await logout(); 
    navigate('/auth');
  }

  const toggleCollapse = () => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    localStorage.setItem('studymate-sidebar-collapsed', String(newState))
  }

  return (
    <div className="flex h-[100dvh] bg-bg overflow-hidden text-text-primary">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-bg/80 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setMobileOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          bg-surface border-r border-border flex flex-col
          transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
          ${mobileOpen ? 'translate-x-0 w-64 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'lg:w-[80px]' : 'lg:w-64'}
        `}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center shadow-glow shrink-0">
              <GraduationCap size={18} className="text-white" />
            </div>
            
            <div className={`transition-opacity duration-300 whitespace-nowrap ${isCollapsed ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
              <h1 className="font-heading font-bold text-lg leading-none tracking-tight">StudyMate</h1>
            </div>
          </div>
          
          <button 
            onClick={toggleCollapse}
            className={`hidden lg:flex items-center justify-center w-6 h-6 rounded-md hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors`}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          
          <button 
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 -mr-2 text-text-muted"
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1 scrollbar-hide">
          {NAV.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
            
            return (
              <NavLink
                key={to} 
                to={to} 
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={`
                  relative flex items-center py-2.5 px-3 rounded-xl transition-all duration-200 group
                  ${isActive ? 'text-primary font-medium' : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'}
                `}
                title={isCollapsed ? label : undefined}
              >
                {/* Active Indicator Background */}
                {isActive && (
                  <div className="absolute inset-0 bg-primary/10 rounded-xl" />
                )}
                
                {/* Active Indicator Bar */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-primary rounded-r-full" />
                )}

                <div className={`relative z-10 flex items-center ${isCollapsed ? 'justify-center w-full lg:w-auto' : 'gap-3'}`}>
                  <Icon 
                    size={20} 
                    className={`shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} 
                  />
                  
                  <span className={`whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'lg:opacity-0 lg:w-0 lg:overflow-hidden' : 'opacity-100'}`}>
                    {label}
                  </span>
                </div>
              </NavLink>
            )
          })}
        </nav>

        {/* User & Settings Footer */}
        <div className="p-3 border-t border-border bg-surface shrink-0">
          {/* Theme Toggle Area */}
          <div className={`flex items-center mb-2 px-2 transition-all duration-300 ${isCollapsed ? 'lg:justify-center' : 'justify-between'}`}>
            <span className={`text-xs font-medium text-text-muted whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'lg:opacity-0 lg:w-0 lg:hidden' : 'opacity-100'}`}>
              Theme
            </span>
            <ThemeToggle />
          </div>

          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-surface-hover/50 hover:bg-surface-hover transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm shrink-0 shadow-sm relative overflow-hidden">
              {/* Subtle pulsing background for avatar */}
              <div className="absolute inset-0 bg-primary/10 animate-pulse-gentle rounded-full"></div>
              <span className="relative z-10">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            
            <div className={`flex-1 min-w-0 transition-all duration-300 ${isCollapsed ? 'lg:opacity-0 lg:w-0 lg:hidden' : 'opacity-100'}`}>
              <p className="text-text-primary text-sm font-medium truncate">{user?.name}</p>
              <p className="text-text-muted text-xs truncate">{user?.email}</p>
            </div>
            
            <button 
              onClick={handleLogout} 
              className={`p-2 rounded-lg text-text-muted hover:text-danger hover:bg-danger/10 transition-colors shrink-0 ${isCollapsed ? 'lg:hidden' : ''}`}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-bg relative">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 flex items-center justify-between px-4 bg-surface/80 backdrop-blur-md border-b border-border z-30 shrink-0 sticky top-0">
          <div className="flex items-center gap-3">
            <button 
              className="p-2 -ml-2 text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-lg transition-colors" 
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-primary" />
              <span className="font-heading font-bold text-lg tracking-tight">StudyMate</span>
            </div>
          </div>
          <ThemeToggle />
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl w-full h-full pb-16 sm:pb-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
