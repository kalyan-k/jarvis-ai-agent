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

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  hover = true,
  delay = 0,
  title,
  icon,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.4, 0, 0.2, 1] }}
      className={clsx(
        hover ? 'glass-card glass-card-interactive' : 'glass p-5',
        className,
      )}
    >
      {title && (
        <div className="flex items-center gap-2.5 mb-4">
          {icon && <div className="icon-box icon-box-sm">{icon}</div>}
          <h3 className="text-[13px] font-semibold text-foreground-secondary tracking-tight">
            {title}
          </h3>
        </div>
      )}
      {children}
    </motion.div>
  );
};

export default GlassCard;
