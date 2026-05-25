import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'studymate-theme'

/**
 * Theme management hook — dark / light / system.
 * Syncs the `dark` class on <html> and persists preference to localStorage.
 * Also listens for the custom `theme-change` event dispatched by <ThemeToggle>.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
    // Default to system preference, fallback to dark
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  const isDark = theme === 'dark'

  // Apply the class to <html> whenever theme changes
  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0F172A')
    } else {
      root.classList.remove('dark')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#FAFAF9')
    }
  }, [isDark])

  // Listen to external theme-change events (from ThemeToggle)
  useEffect(() => {
    const handleExternalChange = () => {
      const hasDark = document.documentElement.classList.contains('dark')
      setThemeState(hasDark ? 'dark' : 'light')
    }
    window.addEventListener('theme-change', handleExternalChange)

    // Also listen for system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = (e) => {
      const stored = localStorage.getItem(STORAGE_KEY)
      // Only follow system if no explicit preference was set
      if (!stored) {
        setThemeState(e.matches ? 'dark' : 'light')
      }
    }
    mediaQuery.addEventListener('change', handleSystemChange)

    return () => {
      window.removeEventListener('theme-change', handleExternalChange)
      mediaQuery.removeEventListener('change', handleSystemChange)
    }
  }, [])

  const setTheme = useCallback((newTheme) => {
    setThemeState(newTheme)
    localStorage.setItem(STORAGE_KEY, newTheme)
    window.dispatchEvent(new Event('theme-change'))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(isDark ? 'light' : 'dark')
  }, [isDark, setTheme])

  return { theme, isDark, setTheme, toggleTheme }
}
