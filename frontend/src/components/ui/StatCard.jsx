import React from 'react';
import { Card } from './Card';
import { Skeleton } from './Skeleton';

export const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary',
  trend,
  isLoading = false,
  className = ''
}) => {
  const colorMap = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
    secondary: 'bg-secondary/10 text-secondary',
    accent: 'bg-accent/10 text-accent'
  };

  return (
    <Card variant="hoverable" className={`flex flex-col animate-scale-in p-5 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        {Icon && (
          <div className={`p-2 rounded-xl ${colorMap[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      <div>
        {isLoading ? (
          <Skeleton className="h-8 w-1/2 mb-1" />
        ) : (
          <div className="text-2xl sm:text-3xl font-bold text-text-primary">
            {value}
          </div>
        )}
        
        {trend && !isLoading && (
          <div className="mt-2 text-sm flex items-center gap-1">
            <span className={trend.isPositive ? 'text-success' : 'text-danger'}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}%
            </span>
            <span className="text-text-muted text-xs ml-1">vs last period</span>
          </div>
        )}
      </div>
    </Card>
  );
};
