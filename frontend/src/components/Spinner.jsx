import React from 'react';

export const Spinner = ({ label, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  }[size] || 'w-8 h-8 border-3';

  return (
    <div className="flex flex-col items-center justify-center p-6 gap-3">
      <div
        className={`${sizeClasses} border-forest/20 border-t-forest rounded-full animate-spin`}
        role="status"
        aria-label="Loading"
      />
      {label && (
        <p className="text-sm font-medium text-forest animate-pulse text-center">
          {label}
        </p>
      )}
    </div>
  );
};
