import React from 'react';

export const Card = React.forwardRef(({ 
  children, 
  variant = 'default',
  className = '', 
  ...props 
}, ref) => {
  const baseStyles = 'rounded-2xl transition-all duration-300';
  
  const variants = {
    default: 'bg-surface border border-border shadow-card',
    hoverable: 'bg-surface border border-border shadow-card hover:border-border-light hover:shadow-card-hover hover:-translate-y-1 cursor-pointer',
    glass: 'bg-surface/80 backdrop-blur-md border border-white/10 dark:border-white/5 shadow-card',
    bordered: 'bg-transparent border-2 border-border',
    ghost: 'bg-surface-hover'
  };

  return (
    <div
      ref={ref}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';
