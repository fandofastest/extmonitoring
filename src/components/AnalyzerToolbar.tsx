import React, { useState } from 'react';
import { PlayStoreApp, SortField, FilterOptions } from '../types/app';
import { Translations } from '../i18n/en';
import { ProgressBar } from './ProgressBar';
import { SortToolbar } from './SortToolbar';
import { FilterToolbar } from './FilterToolbar';
import { StatCard } from './StatCard';
import { RefreshCw, Download, Layers, ChevronUp, Sparkles } from 'lucide-react';

interface AnalyzerToolbarProps {
  query: string;
  detectedCount: number;
  analyzedCount: number;
  apps: PlayStoreApp[];
  currentSort: SortField;
  onSortChange: (field: SortField) => void;
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
  onOpenCompare: () => void;
  comparedCount: number;
  t: Translations;
}

export const AnalyzerToolbar: React.FC<AnalyzerToolbarProps> = ({
  query,
  detectedCount,
  analyzedCount,
  apps,
  currentSort,
  onSortChange,
  filters,
  onFilterChange,
  onRefresh,
  onExportCsv,
  onOpenCompare,
  comparedCount,
  t
}) => {
  const [collapsed, setCollapsed] = useState(false);

  // Calculate top apps for StatCard
  const topInstallsApp = [...apps].sort((a, b) => (b.minimumInstall || 0) - (a.minimumInstall || 0))[0];
  const topRatingApp = [...apps].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
  const mostReviewedApp = [...apps].sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))[0];
  const newestApp = [...apps].filter(a => a.lastUpdated).sort((a, b) => new Date(b.lastUpdated!).getTime() - new Date(a.lastUpdated!).getTime())[0];
  const oldestApp = [...apps].filter(a => a.firstAvailable).sort((a, b) => new Date(a.firstAvailable!).getTime() - new Date(b.firstAvailable!).getTime())[0];

  if (collapsed) {
    return (
      <div className="my-3 font-sans text-xs flex justify-end">
        <button
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg font-semibold transition-all transform hover:scale-105"
        >
          <Sparkles className="w-4 h-4" />
          <span>PS Analyzer ({analyzedCount}/{detectedCount})</span>
        </button>
      </div>
    );
  }

  return (
    <div className="my-4 p-4 bg-white dark:bg-[#202124] border border-gray-200 dark:border-gray-700 rounded-xl shadow-md font-sans text-xs text-gray-800 dark:text-gray-200">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
            PS
          </div>
          <div>
            <h2 className="font-bold text-sm text-gray-900 dark:text-gray-100 leading-none">
              {t.shortName}
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">{t.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {comparedCount > 0 && (
            <button
              onClick={onOpenCompare}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg font-semibold hover:bg-indigo-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.compareCount.replace('{count}', String(comparedCount))}</span>
            </button>
          )}

          <button
            onClick={onRefresh}
            title={t.refresh}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.refresh}</span>
          </button>

          <button
            onClick={onExportCsv}
            title={t.exportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportCsv}</span>
          </button>

          <button
            onClick={() => setCollapsed(true)}
            title="Collapse"
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-1"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Query & Status Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3 bg-gray-50 dark:bg-gray-800/40 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
        <div>
          <span className="text-[10px] text-gray-400 uppercase font-semibold">{t.query}</span>
          <div className="font-bold text-indigo-600 dark:text-indigo-400 text-sm truncate">{query || 'apps'}</div>
        </div>

        <div>
          <span className="text-[10px] text-gray-400 uppercase font-semibold">{t.appsDetected}</span>
          <div className="font-bold text-gray-800 dark:text-gray-200 text-sm">{detectedCount}</div>
        </div>

        <div>
          <span className="text-[10px] text-gray-400 uppercase font-semibold">{t.analyzed}</span>
          <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{analyzedCount}</div>
        </div>
      </div>

      {/* Progress Bar */}
      {analyzedCount < detectedCount && (
        <div className="mb-3">
          <ProgressBar current={analyzedCount} total={detectedCount} />
        </div>
      )}

      {/* Stat Cards Summary */}
      <StatCard
        t={t}
        highestInstallApp={topInstallsApp}
        highestRatingApp={topRatingApp}
        mostReviewedApp={mostReviewedApp}
        newestApp={newestApp}
        oldestApp={oldestApp}
      />

      {/* Sort & Filter Toolbars */}
      <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-3 mt-2">
        <SortToolbar currentSort={currentSort} onSortChange={onSortChange} t={t} />
        <FilterToolbar filters={filters} onFilterChange={onFilterChange} t={t} />
      </div>
    </div>
  );
};
