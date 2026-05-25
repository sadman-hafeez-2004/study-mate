import React from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = React.forwardRef(({ 
  label, 
  error, 
  options = [], 
  className = '', 
  containerClassName = '',
  leftIcon,
  id,
  ...props 
}, ref) => {
  const selectId = id || React.useId();
  
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      
      <div className="relative flex items-center group">
        {leftIcon && (
          <div className="absolute left-3.5 text-text-muted group-focus-within:text-primary pointer-events-none transition-colors z-10">
            {leftIcon}
          </div>
        )}
        
        <select
          ref={ref}
          id={selectId}
          className={`
            w-full bg-bg-secondary border text-text-primary appearance-none
            rounded-xl py-2.5 transition-all duration-200 outline-none
            focus:border-primary focus:ring-2 focus:ring-primary/20
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border'}
            ${leftIcon ? 'pl-10' : 'pl-4'}
            pr-10
            ${className}
          `}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        
        <div className="absolute right-3.5 text-text-muted pointer-events-none transition-transform group-focus-within:rotate-180 duration-300">
          <ChevronDown className="w-5 h-5" />
        </div>
      </div>
      
      {error && (
        <p className="text-xs text-danger animate-fade-in-up">{error}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
