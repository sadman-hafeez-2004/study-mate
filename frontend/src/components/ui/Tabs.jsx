import React, { useState, useEffect, useRef } from 'react';

export const Tabs = ({ 
  tabs, 
  activeTab, 
  onChange, 
  className = '',
  fullWidth = false
}) => {
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabsRef = useRef([]);

  useEffect(() => {
    const activeIndex = tabs.findIndex(t => t.id === activeTab);
    const activeElement = tabsRef.current[activeIndex];
    
    if (activeElement) {
      setIndicatorStyle({
        left: activeElement.offsetLeft,
        width: activeElement.offsetWidth,
      });
    }
  }, [activeTab, tabs]);

  return (
    <div className={`relative flex items-center p-1 bg-surface-hover rounded-xl ${fullWidth ? 'w-full' : 'w-fit'} ${className}`}>
      {/* Sliding Indicator */}
      <div 
        className="absolute h-[calc(100%-8px)] bg-surface border border-border shadow-sm rounded-lg transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={indicatorStyle}
      />
      
      {/* Tabs */}
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        
        return (
          <button
            key={tab.id}
            ref={el => tabsRef.current[index] = el}
            onClick={() => onChange(tab.id)}
            className={`
              relative z-10 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200
              ${fullWidth ? 'flex-1' : ''}
              ${isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary'}
            `}
          >
            {Icon && <Icon className="w-4 h-4" />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
