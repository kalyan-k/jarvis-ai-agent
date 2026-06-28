import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
  title?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: 'primary' | 'secondary' | 'accent' | 'warning';
}

const accentColors = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  accent: 'text-accent',
  warning: 'text-warning',
};

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  hover = true,
  delay = 0,
  title,
  icon,
  accent = 'primary',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={clsx(hover ? 'glass-card' : 'glass p-6', className)}
    >
      {title && (
        <h3 className={clsx('text-base font-semibold mb-4 flex items-center gap-2', accentColors[accent])}>
          {icon}
          {title}
        </h3>
      )}
      {children}
    </motion.div>
  );
};

export default GlassCard;
