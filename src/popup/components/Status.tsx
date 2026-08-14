import React from 'react';
import { Translations } from '../../i18n/en';
import { Search, Package, AlertCircle, RefreshCw, Download, ExternalLink } from 'lucide-react';

interface StatusProps {
  mode: 'search' | 'app_detail' | 'unsupported';
  query: string;
  appsCount: number;
  analyzedCount: number;
  t: Translations;
  onRefresh: () => void;
  onExportCsv: () => void;
}

export const Status: React.FC<StatusProps> = ({
  mode,
  query,
  appsCount,
  analyzedCount,
  t,
  onRefresh,
  onExportCsv
}) => {
  return (
    <div className="space-y-4">
      {/* Mode Badge Banner */}
      <div className="flex items-center justify-between p-3 bg-white dark:bg-[#202124] rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-2">
          {mode === 'search' && <Search className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
          {mode === 'app_detail' && <Package className="w-4 h-4 text-blue-500" />}
          {mode === 'unsupported' && <AlertCircle className="w-4 h-4 text-amber-500" />}

          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold">Current Page</div>
            <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
              {mode === 'search' && t.searchMode}
              {mode === 'app_detail' && t.appDetailMode}
              {mode === 'unsupported' && t.unsupportedPage}
            </div>
          </div>
        </div>

        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
          mode === 'unsupported'
            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
        }`}>
          {mode === 'unsupported' ? 'Inactive' : 'Active'}
        </span>
      </div>

      {/* Search Metadata Info */}
      {mode === 'search' ? (
        <div className="bg-white dark:bg-[#202124] p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
            <span className="text-xs text-gray-500">{t.query}:</span>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate max-w-[200px]">
              {query || 'apps'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase font-semibold">{t.appsDetected}</div>
              <div className="text-lg font-black text-gray-800 dark:text-gray-100">{appsCount}</div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase font-semibold">{t.analyzed}</div>
              <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{analyzedCount}</div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={onRefresh}
              className="flex items-center justify-center gap-1.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-xl text-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.refresh}</span>
            </button>

            <button
              onClick={onExportCsv}
              className="flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.exportCsv}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#202124] p-4 rounded-xl border border-gray-200 dark:border-gray-700 text-center space-y-3 shadow-sm">
          <p className="text-xs text-gray-500 leading-relaxed">
            {t.unsupportedNotice}
          </p>

          <button
            onClick={() => window.open('https://play.google.com/store/search?q=mp3%20juices&c=apps', '_blank')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Sample Search</span>
          </button>
        </div>
      )}
    </div>
  );
};
