import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { useThemeStore } from '@/store/theme';

const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { resolved, toggleTheme } = useThemeStore();
  const isDark = resolved === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`btn-ghost relative p-2.5 rounded-xl ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <motion.div
        key={resolved}
        initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
      >
        {isDark ? <Sun size={18} className="text-warning" /> : <Moon size={18} className="text-primary" />}
      </motion.div>
    </button>
  );
};

export default ThemeToggle;
