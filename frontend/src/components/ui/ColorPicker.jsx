import React from 'react';

export const ColorPicker = ({ selectedColor, onSelect, className = '' }) => {
  const PRESET_COLORS = [
    '#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#64748B', '#14B8A6', '#F43F5E'
  ];

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {PRESET_COLORS.map(color => (
        <button
          key={color}
          type="button"
          onClick={() => onSelect(color)}
          className={`
            w-8 h-8 rounded-full shadow-sm transition-all duration-200
            ${selectedColor === color ? 'ring-2 ring-offset-2 ring-offset-surface ring-primary scale-110' : 'hover:scale-110'}
          `}
          style={{ backgroundColor: color }}
          aria-label={`Select color ${color}`}
        />
      ))}
      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-border shrink-0 cursor-pointer group">
        <input
          type="color"
          value={selectedColor}
          onChange={(e) => onSelect(e.target.value)}
          className="absolute -top-2 -left-2 w-12 h-12 cursor-pointer opacity-0"
          aria-label="Custom color picker"
        />
        <div 
          className="w-full h-full flex items-center justify-center bg-surface-hover transition-colors group-hover:bg-border"
          style={{ 
            background: `conic-gradient(red, yellow, lime, aqua, blue, magenta, red)` 
          }}
        >
          <div className="w-5 h-5 bg-surface rounded-full flex items-center justify-center">
            <span className="text-xs font-bold">+</span>
          </div>
        </div>
      </div>
    </div>
  );
};
