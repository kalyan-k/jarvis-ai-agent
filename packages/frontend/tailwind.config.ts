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
        card: 'var(--card)',
        'card-hover': 'var(--card-hover)',
        primary: 'var(--primary)',
        'primary-muted': 'var(--primary-muted)',
        secondary: 'var(--secondary)',
        'secondary-muted': 'var(--secondary-muted)',
        accent: 'var(--accent)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        foreground: 'var(--foreground)',
        muted: 'var(--muted)',
        border: 'var(--border)',
        'border-hover': 'var(--border-hover)',
        glass: 'var(--glass)',
        'glass-border': 'var(--glass-border)',
        // Legacy aliases for gradual migration
        neon: {
          blue: 'var(--primary)',
          cyan: 'var(--primary)',
          purple: 'var(--secondary)',
          pink: 'var(--secondary)',
        },
        background: {
          DEFAULT: 'var(--bg)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--card)',
        },
        'foreground-muted': 'var(--muted)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        neon: 'var(--shadow-glow)',
        glass: 'var(--shadow)',
        card: 'var(--shadow)',
        'card-hover': 'var(--shadow), var(--shadow-glow)',
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },
      animation: {
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 4px rgba(0,212,255,0.4))' },
          '50%': { filter: 'drop-shadow(0 0 12px rgba(0,212,255,0.7))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      transitionDuration: {
        theme: '350ms',
      },
    },
  },
  plugins: [typography, forms],
};
