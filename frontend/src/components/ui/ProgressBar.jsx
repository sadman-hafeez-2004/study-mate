import React, { useEffect, useState } from 'react';

export const ProgressBar = ({ 
  progress = 0, 
  color = 'primary', 
  height = 'md',
  className = '',
  animated = true,
  showLabel = false
}) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    // Delay setting value slightly to trigger CSS transition on mount
    const timer = setTimeout(() => {
      setValue(Math.min(Math.max(progress, 0), 100));
    }, 50);
    return () => clearTimeout(timer);
  }, [progress]);

  const heights = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3'
  };

  const colors = {
    primary: 'bg-primary shadow-[0_0_10px_rgba(79,70,229,0.4)]',
    success: 'bg-success shadow-[0_0_10px_rgba(16,185,129,0.4)]',
    warning: 'bg-warning shadow-[0_0_10px_rgba(249,115,22,0.4)]',
    danger: 'bg-danger shadow-[0_0_10px_rgba(239,68,68,0.4)]',
    secondary: 'bg-secondary',
    accent: 'bg-accent'
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium mb-1.5">
          <span className="text-text-secondary">Progress</span>
          <span className="text-text-primary">{Math.round(value)}%</span>
        </div>
      )}
      <div className={`w-full bg-bg-tertiary rounded-full overflow-hidden ${heights[height]}`}>
        <div 
          className={`h-full rounded-full transition-all ease-out ${animated ? 'duration-1000' : 'duration-0'} ${colors[color]}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
};
