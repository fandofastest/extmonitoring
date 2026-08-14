import React from 'react';
import { PlayStoreApp } from '../types/app';
import { Translations } from '../i18n/en';
import { X, Trash2 } from 'lucide-react';
import { formatMinInstallNumber } from '../utils/installParser';

interface ComparisonTableProps {
  apps: PlayStoreApp[];
  t: Translations;
  onClose: () => void;
  onClear: () => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ apps, t, onClose, onClear }) => {
  if (apps.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 font-sans text-xs">
      <div className="bg-white dark:bg-[#202124] text-gray-900 dark:text-gray-100 rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">{t.comparisonTitle}</h3>
            <p className="text-xs text-gray-500">{apps.length} apps selected for comparison</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClear}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearComparison}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Table Content */}
        <div className="overflow-x-auto p-4 flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                <th className="p-3 font-semibold text-gray-500 min-w-[140px]">Metric</th>
                {apps.map((app, idx) => (
                  <th key={app.packageName || idx} className="p-3 font-semibold min-w-[200px]">
                    <div className="flex items-center gap-2">
                      {app.icon && (
                        <img src={app.icon} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      )}
                      <div>
                        <div className="font-bold text-gray-900 dark:text-gray-100 truncate max-w-[160px]" title={app.name || ''}>
                          {app.name}
                        </div>
                        <div className="text-[10px] font-mono text-gray-400 truncate max-w-[160px]">
                          {app.packageName}
                        </div>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {/* Installs */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.installs}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3 font-bold text-indigo-600 dark:text-indigo-400">
                    {app.installRange || t.notAvailable}
                  </td>
                ))}
              </tr>

              {/* Min Installs */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.minimumInstalls}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3">
                    {formatMinInstallNumber(app.minimumInstall)}
                  </td>
                ))}
              </tr>

              {/* Rating */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.rating}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3 font-semibold text-amber-500">
                    {app.rating ? `${app.rating} ★` : t.notAvailable}
                  </td>
                ))}
              </tr>

              {/* Reviews */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.reviews}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3">
                    {app.reviewCount ? app.reviewCount.toLocaleString('en-US') : t.notAvailable}
                  </td>
                ))}
              </tr>

              {/* App Age */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.appAge}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3">
                    {app.appAge || t.unknown}
                  </td>
                ))}
              </tr>

              {/* Last Updated */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.lastUpdated}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3">
                    {app.lastUpdated || t.notAvailable}
                  </td>
                ))}
              </tr>

              {/* Developer */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.developer}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3 text-gray-600 dark:text-gray-400 truncate max-w-[200px]" title={app.developer || ''}>
                    {app.developer || t.notAvailable}
                  </td>
                ))}
              </tr>

              {/* Category */}
              <tr>
                <td className="p-3 font-medium text-gray-500">{t.category}</td>
                {apps.map((app, idx) => (
                  <td key={idx} className="p-3">
                    {app.category || t.notAvailable}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
