import React from 'react';
import { SortField } from '../types/app';
import { Translations } from '../i18n/en';
import { ArrowUpDown } from 'lucide-react';

interface SortToolbarProps {
  currentSort: SortField;
  onSortChange: (field: SortField) => void;
  t: Translations;
}

export const SortToolbar: React.FC<SortToolbarProps> = ({ currentSort, onSortChange, t }) => {
  const fields: { field: SortField; label: string }[] = [
    { field: 'original', label: t.original },
    { field: 'installs', label: t.installs },
    { field: 'rating', label: t.rating },
    { field: 'reviews', label: t.reviews },
    { field: 'age', label: t.appAge },
    { field: 'updated', label: t.lastUpdated },
  ];

  return (
    <div className="flex items-center gap-1.5 flex-wrap font-sans text-xs">
      <span className="flex items-center gap-1 text-gray-500 font-medium">
        <ArrowUpDown className="w-3 h-3" />
        <span>{t.sortBy}:</span>
      </span>

      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg">
        {fields.map(({ field, label }) => (
          <button
            key={field}
            onClick={() => onSortChange(field)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
              currentSort === field
                ? 'bg-white dark:bg-[#2c2d30] text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};
