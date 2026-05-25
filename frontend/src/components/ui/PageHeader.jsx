import React from 'react';

export const PageHeader = ({ 
  title, 
  description, 
  action, 
  className = '' 
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in-up ${className}`}>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-text-secondary mt-1">
            {description}
          </p>
        )}
      </div>
      
      {action && (
        <div className="flex items-center shrink-0">
          {action}
        </div>
      )}
    </div>
  );
};
