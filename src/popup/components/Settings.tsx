import React from 'react';
import { ExtensionSettings, CACHE_DURATION_OPTIONS } from '../../types/settings';
import { Translations } from '../../i18n/en';
import { Globe, Moon, Database, Zap, Trash2 } from 'lucide-react';

interface SettingsProps {
  settings: ExtensionSettings;
  onUpdateSettings: (newSettings: Partial<ExtensionSettings>) => void;
  onClearCache: () => void;
  t: Translations;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onUpdateSettings,
  onClearCache,
  t
}) => {
  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="bg-white dark:bg-[#202124] p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-2">
          {t.settings}
        </h3>

        {/* Language Option */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Globe className="w-4 h-4 text-indigo-500" />
            <span>{t.language}</span>
          </span>
          <select
            value={settings.language}
            onChange={(e) => onUpdateSettings({ language: e.target.value as any })}
            className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-1 text-xs text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-indigo-500"
          >
            <option value="system">{t.system}</option>
            <option value="en">English</option>
            <option value="id">Indonesian</option>
          </select>
        </div>

        {/* Theme Option */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Moon className="w-4 h-4 text-purple-500" />
            <span>{t.theme}</span>
          </span>
          <select
            value={settings.theme}
            onChange={(e) => onUpdateSettings({ theme: e.target.value as any })}
            className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-1 text-xs text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-indigo-500"
          >
            <option value="system">{t.system}</option>
            <option value="light">{t.light}</option>
            <option value="dark">{t.dark}</option>
          </select>
        </div>

        {/* Cache Duration */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Database className="w-4 h-4 text-blue-500" />
            <span>{t.cacheDuration}</span>
          </span>
          <select
            value={settings.cacheDurationMs}
            onChange={(e) => onUpdateSettings({ cacheDurationMs: Number(e.target.value) })}
            className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-1 text-xs text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-indigo-500"
          >
            {CACHE_DURATION_OPTIONS.map(opt => (
              <option key={opt.ms} value={opt.ms}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Max Concurrent Requests */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>{t.maxConcurrent}</span>
          </span>
          <select
            value={settings.maxConcurrentRequests}
            onChange={(e) => onUpdateSettings({ maxConcurrentRequests: Number(e.target.value) })}
            className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-1 text-xs text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-indigo-500"
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3 (Default)</option>
          </select>
        </div>
      </div>

      {/* Clear Cache Button */}
      <button
        onClick={onClearCache}
        className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 font-semibold rounded-xl text-xs transition-colors border border-red-200 dark:border-red-800/50"
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span>Clear Application Cache</span>
      </button>
    </div>
  );
};
