import React from 'react';
import { Button } from './Button';

export const EmptyState = ({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  onAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 md:p-12 animate-fade-in-up ${className}`}>
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 animate-float shadow-glow">
          <Icon className="w-8 h-8" />
        </div>
      )}
      
      <h3 className="text-xl font-semibold text-text-primary mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-text-secondary max-w-sm mb-8">
          {description}
        </p>
      )}
      
      {actionLabel && onAction && (
        <Button onClick={onAction} className="min-w-[140px]">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
