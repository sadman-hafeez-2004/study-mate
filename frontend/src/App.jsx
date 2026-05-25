import React, { useEffect, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore.js'
import { useFocusStore } from './store/focusStore.js'
import { useTheme } from './hooks/useTheme.js'
import AppLayout from './components/layout/AppLayout.jsx'

// Lazy-loaded pages for code-splitting
const AuthPage      = React.lazy(() => import('./pages/AuthPage.jsx'))
const Dashboard     = React.lazy(() => import('./pages/Dashboard.jsx'))
const FocusPage     = React.lazy(() => import('./pages/FocusPage.jsx'))
const TopicsPage    = React.lazy(() => import('./pages/TopicsPage.jsx'))
const NotesPage     = React.lazy(() => import('./pages/NotesPage.jsx'))
const PlannerPage   = React.lazy(() => import('./pages/PlannerPage.jsx'))
const TrackerPage   = React.lazy(() => import('./pages/TrackerPage.jsx'))
const RevisionsPage = React.lazy(() => import('./pages/RevisionsPage.jsx'))
const SettingsPage  = React.lazy(() => import('./pages/SettingsPage.jsx'))

/* ─── Suspense Fallback ───────────────────────────────────── */
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-border" />
        <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
      <p className="text-sm text-text-muted animate-pulse-gentle">Loading…</p>
    </div>
  </div>
)

/* ─── Private Route ───────────────────────────────────────── */
const PrivateRoute = ({ children }) => {
  const token = useAuthStore(s => s.token)
  return token ? children : <Navigate to="/auth" replace />
}

// Hydrate auth token synchronously before any component renders
useAuthStore.getState().hydrate()

/* ─── App ─────────────────────────────────────────────────── */
export default function App() {
  const tick = useFocusStore(s => s.tick)
  const { isDark } = useTheme()

  useEffect(() => {
    useAuthStore.getState().initAuth()
    const interval = setInterval(() => tick(), 1000)
    return () => clearInterval(interval)
  }, [tick])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: isDark ? '#1E293B' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            border: `1px solid ${isDark ? '#334155' : '#E5E7EB'}`,
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
            boxShadow: isDark
              ? '0 8px 24px rgba(0, 0, 0, 0.4)'
              : '0 8px 24px rgba(15, 23, 42, 0.08)',
          },
          success: { iconTheme: { primary: '#10B981', secondary: isDark ? '#F8FAFC' : '#FFFFFF' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: isDark ? '#F8FAFC' : '#FFFFFF' } },
        }}
      />
      <Routes>
        <Route path="/auth" element={
          <Suspense fallback={<PageLoader />}>
            <AuthPage />
          </Suspense>
        } />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="focus" element={<Suspense fallback={<PageLoader />}><FocusPage /></Suspense>} />
          <Route path="topics" element={<Suspense fallback={<PageLoader />}><TopicsPage /></Suspense>} />
          <Route path="notes" element={<Suspense fallback={<PageLoader />}><NotesPage /></Suspense>} />
          <Route path="planner" element={<Suspense fallback={<PageLoader />}><PlannerPage /></Suspense>} />
          <Route path="tracker" element={<Suspense fallback={<PageLoader />}><TrackerPage /></Suspense>} />
          <Route path="revisions" element={<Suspense fallback={<PageLoader />}><RevisionsPage /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
