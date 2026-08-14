import React, { useState } from 'react';
import { PlayStoreApp } from '../types/app';
import { Translations } from '../i18n/en';
import { copyAppDataToClipboard } from '../utils/clipboard';
import { formatMinInstallNumber } from '../utils/installParser';
import { Download, Calendar, Star, MessageSquare, Clock, Package, HardDrive, User, Copy, RefreshCw, X, Sparkles, Check } from 'lucide-react';

interface AppDetailPanelProps {
  app: PlayStoreApp;
  t: Translations;
  onRefresh: () => void;
}

export const AppDetailPanel: React.FC<AppDetailPanelProps> = ({ app, t, onRefresh }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyAppDataToClipboard(app);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (collapsed) {
    return (
      <div className="fixed bottom-6 right-6 z-[999999] font-sans text-xs">
        <button
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl font-bold transition-all transform hover:scale-105"
        >
          <Sparkles className="w-4 h-4" />
          <span>PS Analyzer</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed top-20 right-6 z-[999999] w-[340px] max-h-[80vh] overflow-y-auto bg-white dark:bg-[#202124] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl font-sans text-xs text-gray-800 dark:text-gray-200 p-4 transition-all">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">
        <div className="flex items-center gap-2 font-bold text-sm text-indigo-600 dark:text-indigo-400">
          <div className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
            PS
          </div>
          <span>{t.shortName}</span>
        </div>

        <button
          onClick={() => setCollapsed(true)}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* App Header Info */}
      <div className="flex items-center gap-3 mb-4 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        {app.icon && (
          <img src={app.icon} alt="" className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0" />
        )}
        <div className="overflow-hidden">
          <div className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate" title={app.name || ''}>
            {app.name || 'App Detail'}
          </div>
          <div className="font-mono text-[10px] text-gray-400 truncate" title={app.packageName || ''}>
            {app.packageName}
          </div>
        </div>
      </div>

      {/* Data Rows */}
      <div className="space-y-3 mb-4 divide-y divide-gray-100 dark:divide-gray-800">
        {/* Installs */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Download className="w-4 h-4 text-blue-500" />
            <span>{t.installs}</span>
          </span>
          <span className="font-bold text-gray-900 dark:text-gray-100">{app.installRange || t.notAvailable}</span>
        </div>

        {/* Minimum Installs */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Download className="w-4 h-4 text-indigo-500" />
            <span>{t.minimumInstalls}</span>
          </span>
          <span className="font-bold text-gray-900 dark:text-gray-100">{formatMinInstallNumber(app.minimumInstall)}</span>
        </div>

        {/* App Age */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Calendar className="w-4 h-4 text-amber-500" />
            <span>{t.appAge}</span>
          </span>
          <span className="font-bold text-gray-900 dark:text-gray-100">{app.appAge || t.unknown}</span>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>{t.rating}</span>
          </span>
          <span className="font-bold text-amber-500">{app.rating !== null ? `${app.rating} ★` : t.notAvailable}</span>
        </div>

        {/* Reviews */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <MessageSquare className="w-4 h-4 text-teal-500" />
            <span>{t.reviews}</span>
          </span>
          <span className="font-bold text-gray-900 dark:text-gray-100">
            {app.reviewCount !== null ? app.reviewCount.toLocaleString('en-US') : t.notAvailable}
          </span>
        </div>

        {/* Last Updated */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Clock className="w-4 h-4 text-purple-500" />
            <span>{t.lastUpdated}</span>
          </span>
          <span className="font-semibold text-gray-800 dark:text-gray-200">{app.lastUpdated || t.notAvailable}</span>
        </div>

        {/* Version */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <Package className="w-4 h-4 text-gray-400" />
            <span>{t.version}</span>
          </span>
          <span className="font-mono text-gray-700 dark:text-gray-300">{app.version || t.notAvailable}</span>
        </div>

        {/* Size */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <HardDrive className="w-4 h-4 text-gray-400" />
            <span>{t.size}</span>
          </span>
          <span className="font-semibold text-gray-800 dark:text-gray-200">{app.size || t.notAvailable}</span>
        </div>

        {/* Developer */}
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-gray-500">
            <User className="w-4 h-4 text-gray-400" />
            <span>{t.developer}</span>
          </span>
          <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[150px]" title={app.developer || ''}>
            {app.developer || t.notAvailable}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 border-t border-gray-100 dark:border-gray-800 pt-3">
        <button
          onClick={handleCopy}
          className="flex items-center justify-center gap-1.5 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold rounded-xl transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? t.copied : t.copy}</span>
        </button>

        <button
          onClick={onRefresh}
          className="flex items-center justify-center gap-1.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{t.refresh}</span>
        </button>
      </div>
    </div>
  );
};
