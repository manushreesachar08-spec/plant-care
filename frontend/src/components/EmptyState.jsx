import React from 'react';
import { Sprout } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Sprout,
  title,
  subtitle,
  actionButton,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-white rounded-3xl border border-forest/10 shadow-subtle ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-forest/5 flex items-center justify-center text-forest mb-4">
        <Icon className="w-8 h-8 text-forest" />
      </div>
      <h3 className="text-lg font-bold text-soft">{title}</h3>
      {subtitle && (
        <p className="text-sm text-soft-muted max-w-md mt-1 mb-6 leading-relaxed">
          {subtitle}
        </p>
      )}
      {actionButton && <div>{actionButton}</div>}
    </div>
  );
};
