import React from 'react';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle = ({ className = '' }) => {
  // Try to use our hook if available, otherwise fallback to local logic
  // Since components might be rendered before useTheme is complete, we provide inline logic
  const [isDark, setIsDark] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('studymate-theme', 'dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0F172A');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('studymate-theme', 'light');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#FAFAF9');
    }
    
    // Dispatch a custom event so useTheme hook can sync
    window.dispatchEvent(new Event('theme-change'));
  };

  // Sync state if it changed externally
  React.useEffect(() => {
    const handleSync = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    window.addEventListener('theme-change', handleSync);
    return () => window.removeEventListener('theme-change', handleSync);
  }, []);

  return (
    <button
      onClick={toggleTheme}
      className={`relative p-2 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors overflow-hidden group ${className}`}
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5">
        <Sun 
          className={`absolute inset-0 w-5 h-5 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isDark ? 'rotate-90 opacity-0 scale-50' : 'rotate-0 opacity-100 scale-100'
          }`} 
        />
        <Moon 
          className={`absolute inset-0 w-5 h-5 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isDark ? 'rotate-0 opacity-100 scale-100' : '-rotate-90 opacity-0 scale-50'
          }`} 
        />
      </div>
    </button>
  );
};
