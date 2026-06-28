import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description }) => (
  <div className="empty-state">
    <div className="empty-state-icon">
      <Icon size={18} strokeWidth={1.75} />
    </div>
    <p className="text-sm font-medium text-foreground-secondary">{title}</p>
    {description && <p className="text-xs text-muted mt-1 max-w-[200px]">{description}</p>}
  </div>
);

export default EmptyState;
