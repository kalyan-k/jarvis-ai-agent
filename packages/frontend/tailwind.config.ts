import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';
import forms from '@tailwindcss/forms';

export default <Config>{
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-tertiary': 'var(--bg-tertiary)',
        card: 'var(--card)',
        'card-hover': 'var(--card-hover)',
        'card-elevated': 'var(--card-elevated)',
        primary: 'var(--primary)',
        'primary-hover': 'var(--primary-hover)',
        'primary-muted': 'var(--primary-muted)',
        secondary: 'var(--secondary)',
        'secondary-muted': 'var(--secondary-muted)',
        accent: 'var(--accent)',
        'accent-muted': 'var(--accent-muted)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        foreground: 'var(--foreground)',
        'foreground-secondary': 'var(--foreground-secondary)',
        muted: 'var(--muted)',
        'muted-subtle': 'var(--muted-subtle)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        'border-hover': 'var(--border-hover)',
        surface: 'var(--surface)',
        'surface-border': 'var(--surface-border)',
        neon: {
          blue: 'var(--primary)',
          cyan: 'var(--primary)',
          purple: 'var(--secondary)',
          pink: 'var(--secondary)',
        },
        background: {
          DEFAULT: 'var(--bg)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
        },
        'foreground-muted': 'var(--muted)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '0.625rem',
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        neon: 'var(--shadow-sm)',
        glass: 'var(--shadow-sm)',
        card: 'var(--shadow-sm)',
        'card-hover': 'var(--shadow-md)',
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        'fade-up': 'fade-up 0.4s cubic-bezier(0.4, 0, 0.2, 1) both',
        'spin-slow': 'spin-slow 1.2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [typography, forms],
};
