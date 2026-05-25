import React from 'react';

export const Input = React.forwardRef(({ 
  label, 
  error, 
  leftIcon, 
  rightIcon, 
  className = '', 
  containerClassName = '',
  id,
  ...props 
}, ref) => {
  const inputId = id || React.useId();
  
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      
      <div className="relative flex items-center group">
        {leftIcon && (
          <div className="absolute left-3.5 text-text-muted group-focus-within:text-primary transition-colors">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full bg-bg-secondary border text-text-primary placeholder-text-muted
            rounded-xl py-2.5 transition-all duration-200 outline-none
            focus:border-primary focus:ring-2 focus:ring-primary/20
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border'}
            ${leftIcon ? 'pl-10' : 'pl-4'}
            ${rightIcon ? 'pr-10' : 'pr-4'}
            ${className}
          `}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute right-3.5 text-text-muted">
            {rightIcon}
          </div>
        )}
      </div>
      
      {error && (
        <p className="text-xs text-danger animate-fade-in-up">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
