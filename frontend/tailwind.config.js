/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary:   { DEFAULT: 'var(--color-primary)', light: 'var(--color-primary-light)', dark: 'var(--color-primary-dark)' },
        secondary: { DEFAULT: 'var(--color-secondary)', light: 'var(--color-secondary-light)' },
        accent:    { DEFAULT: 'var(--color-accent)', light: 'var(--color-accent-light)' },
        success:   { DEFAULT: 'var(--color-success)', light: 'var(--color-success-light)' },
        danger:    { DEFAULT: 'var(--color-danger)', light: 'var(--color-danger-light)' },
        warning:   { DEFAULT: 'var(--color-warning)' },
        surface: {
          DEFAULT: 'var(--color-surface)',
          hover:   'var(--color-surface-hover)',
          active:  'var(--color-surface-active)',
        },
        bg: {
          DEFAULT:   'var(--color-bg)',
          secondary: 'var(--color-bg-secondary)',
          tertiary:  'var(--color-bg-tertiary)',
        },
        border: { DEFAULT: 'var(--color-border)', light: 'var(--color-border-light)' },
        text: {
          primary:   'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted:     'var(--color-text-muted)',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-out',
        'fade-in-up': 'fadeInUp 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-gentle': 'pulseGentle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeInUp: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } },
        slideInRight: { from: { opacity: '0', transform: 'translateX(20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        pulseGentle: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '.7' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-5px)' } },
      },
      boxShadow: {
        xs:          '0 1px 2px rgba(0,0,0,0.05)',
        soft:        '0 2px 8px var(--shadow-color)',
        elevated:    '0 8px 24px var(--shadow-color)',
        glow:        '0 0 24px var(--color-primary-glow)',
        'glow-green':'0 0 24px var(--color-success-glow)',
        card:        '0 4px 16px var(--shadow-color)',
        'card-hover':'0 8px 32px var(--shadow-color-hover)',
      },
    },
  },
  plugins: [],
}
