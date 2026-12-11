import React from 'react';

export const StatCard = ({ title, value, icon: Icon, color = 'forest', subtitle }) => {
  const colorStyles = {
    forest: 'bg-forest/10 text-forest',
    leaf: 'bg-leaf/15 text-leaf-dark',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-800',
  }[color] || 'bg-forest/10 text-forest';

  return (
    <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-subtle flex items-start justify-between transition hover:shadow-premium">
      <div>
        <p className="text-xs font-semibold text-soft-muted uppercase tracking-wider">
          {title}
        </p>
        <p className="text-3xl font-bold text-soft mt-2 tracking-tight">
          {value !== undefined && value !== null ? value : 0}
        </p>
        {subtitle && (
          <p className="text-xs text-soft-muted mt-1">
            {subtitle}
          </p>
        )}
      </div>

      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${colorStyles}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};
