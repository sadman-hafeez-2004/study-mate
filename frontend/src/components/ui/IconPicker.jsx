import React from 'react';
import * as Icons from 'lucide-react';

export const IconPicker = ({ selectedIcon, onSelect, className = '' }) => {
  // A curated list of good icons for study topics
  const POPULAR_ICONS = [
    'Book', 'BookOpen', 'Brain', 'Calculator', 'Code', 'Cpu', 'Database',
    'Dna', 'FlaskConical', 'Globe', 'GraduationCap', 'Languages', 'Laptop',
    'Lightbulb', 'LineChart', 'Microscope', 'Music', 'Palette', 'PenTool',
    'PieChart', 'Trophy', 'FileText', 'Bookmark'
  ];

  return (
    <div className={`grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-[200px] overflow-y-auto p-2 border border-border rounded-xl bg-bg-secondary ${className}`}>
      {POPULAR_ICONS.map(iconName => {
        const IconCmp = Icons[iconName];
        if (!IconCmp) return null;
        
        const isSelected = selectedIcon === iconName;
        
        return (
          <button
            key={iconName}
            type="button"
            onClick={() => onSelect(iconName)}
            className={`
              flex items-center justify-center p-2 rounded-lg transition-all duration-200
              ${isSelected 
                ? 'bg-primary text-white shadow-sm' 
                : 'text-text-secondary hover:bg-surface hover:text-text-primary'
              }
            `}
            title={iconName}
          >
            <IconCmp className="w-5 h-5" />
          </button>
        );
      })}
    </div>
  );
};
