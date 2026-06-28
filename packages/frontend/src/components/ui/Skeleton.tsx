import React from 'react';
import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
  lines?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, lines = 1 }) => {
  if (lines === 1) {
    return <div className={clsx('skeleton', className)} aria-hidden="true" />;
  }

  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={clsx('skeleton h-3', className)}
          style={{ width: `${100 - i * 12}%` }}
        />
      ))}
    </div>
  );
};

export default Skeleton;
