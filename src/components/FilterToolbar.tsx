import React from 'react';
import { FilterOptions } from '../types/app';
import { Translations } from '../i18n/en';
import { Filter } from 'lucide-react';

interface FilterToolbarProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  t: Translations;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({ filters, onFilterChange, t }) => {
  const installOptions = [
    { label: t.any, value: 0 },
    { label: '1K+', value: 1_000 },
    { label: '10K+', value: 10_000 },
    { label: '100K+', value: 100_000 },
    { label: '1M+', value: 1_000_000 },
    { label: '10M+', value: 10_000_000 },
    { label: '100M+', value: 100_000_000 }
  ];

  const ratingOptions = [
    { label: t.any, value: 0 },
    { label: '3.0+', value: 3.0 },
    { label: '3.5+', value: 3.5 },
    { label: '4.0+', value: 4.0 },
    { label: '4.5+', value: 4.5 }
  ];

  return (
    <div className="flex items-center gap-3 flex-wrap font-sans text-xs">
      <span className="flex items-center gap-1 text-gray-500 font-medium">
        <Filter className="w-3 h-3" />
        <span>{t.filterBy}:</span>
      </span>

      {/* Min Installs Dropdown */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-gray-400">{t.minInstallsFilter}:</span>
        <select
          value={filters.minInstalls}
          onChange={(e) => onFilterChange({ ...filters, minInstalls: Number(e.target.value) })}
          className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-0.5 text-[11px] text-gray-700 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500"
        >
          {installOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Min Rating Dropdown */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-gray-400">{t.minRatingFilter}:</span>
        <select
          value={filters.minRating}
          onChange={(e) => onFilterChange({ ...filters, minRating: Number(e.target.value) })}
          className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-2 py-0.5 text-[11px] text-gray-700 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500"
        >
          {ratingOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};
