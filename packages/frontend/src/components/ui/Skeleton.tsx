import React from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
  lines?: number;
  variant?: 'default' | 'widget' | 'card';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, lines = 1, variant = 'default' }) => {
  if (variant === 'widget') {
    return (
      <div className="space-y-2.5" aria-hidden="true">
        <div className={clsx('skeleton h-3 w-24', className)} />
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-14 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="flex items-center gap-2">
          <div className="skeleton w-8 h-8 rounded-lg" />
          <div className="skeleton h-3 w-28" />
        </div>
        <div className={clsx('skeleton h-20 rounded-lg', className)} />
      </div>
    );
  }

  if (lines === 1) {
    return <div className={clsx('skeleton', className)} aria-hidden="true" />;
  }

  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={clsx('skeleton-text', className)}
          style={{ width: `${100 - i * 14}%` }}
        />
      ))}
    </div>
  );
};

export default Skeleton;
