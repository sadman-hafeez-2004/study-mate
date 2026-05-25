import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div 
      className={`animate-pulse-gentle bg-surface-hover rounded-xl ${className}`} 
      {...props} 
    />
  );
};

export const SkeletonText = ({ className = '', lines = 1, ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full" {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton 
          key={i} 
          className={`h-4 ${i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'} ${className}`} 
        />
      ))}
    </div>
  );
};

export const SkeletonCard = ({ className = '', ...props }) => {
  return (
    <div className={`p-6 bg-surface border border-border rounded-2xl ${className}`} {...props}>
      <div className="flex items-start gap-4">
        <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
        <div className="flex-1">
          <SkeletonText lines={2} className="mb-4" />
          <Skeleton className="h-2 w-full mt-4" />
        </div>
      </div>
    </div>
  );
};
