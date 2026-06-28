import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';
import forms from '@tailwindcss/forms';

export default <Config>{
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neon palette
        neon: {
          blue: 'hsl(210, 100%, 55%)',
          cyan: 'hsl(185, 100%, 65%)',
          purple: 'hsl(260, 100%, 70%)',
          pink: 'hsl(330, 100%, 70%)',
        },
        // Glassmorphism translucent layers
        glass: {
          default: 'rgba(255, 255, 255, 0.12)',
          darker: 'rgba(0, 0, 0, 0.24)',
        },
        // Dark theme greys
        background: {
          DEFAULT: '#0a0a0a',
          secondary: '#121212',
          tertiary: '#1c1c1c',
        },
        foreground: {
          DEFAULT: '#e5e5e5',
          muted: '#999999',
        },
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      boxShadow: {
        neon: '0 0 10px rgba(0, 191, 255, 0.6), 0 0 30px rgba(0, 191, 255, 0.4)',
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
      },
      animation: {
        pulseGlow: 'pulseGlow 2s infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0,191,255,0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(0,191,255,0.9)' },
        },
        float: {
          '0%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
          '100%': { transform: 'translateY(0px)' },
        },
      },
    },
  },
  plugins: [typography, forms],
};
