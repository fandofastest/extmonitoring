import { useEffect, useState } from 'react';
import { ExtensionSettings, DEFAULT_SETTINGS } from '../types/settings';
import { getTranslations } from '../i18n';
import { Status } from './components/Status';
import { Settings } from './components/Settings';
import { PageStatusResponseMessage } from '../types/messages';
import { Sparkles, Sliders } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'status' | 'settings'>('status');
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [pageStatus, setPageStatus] = useState<PageStatusResponseMessage>({
    type: 'PAGE_STATUS_RESPONSE',
    mode: 'unsupported'
  });

  const t = getTranslations(settings.language);

  useEffect(() => {
    // Load extension settings
    chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (res) => {
      if (res && res.settings) {
        setSettings(res.settings);
      }
    });

    // Query active tab status
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTabObj = tabs[0];
      if (activeTabObj && activeTabObj.id) {
        chrome.tabs.sendMessage(activeTabObj.id, { type: 'GET_CURRENT_PAGE_STATUS' }, (res: PageStatusResponseMessage) => {
          if (!chrome.runtime.lastError && res) {
            setPageStatus(res);
          } else if (activeTabObj.url) {
            // Fallback URL parser if content script is not yet injected into tab (requires page refresh)
            const tabUrl = activeTabObj.url;
            if (tabUrl.includes('play.google.com/store/search')) {
              const urlObj = new URL(tabUrl);
              const q = urlObj.searchParams.get('q') || '';
              setPageStatus({
                type: 'PAGE_STATUS_RESPONSE',
                mode: 'search',
                context: { query: q, category: 'apps', language: 'en', country: null, isAppSearch: true },
                appsCount: 0,
                analyzedCount: 0
              });
            } else if (tabUrl.includes('play.google.com/store/apps/details')) {
              setPageStatus({
                type: 'PAGE_STATUS_RESPONSE',
                mode: 'app_detail',
                context: { query: null, category: null, language: 'en', country: null, isAppSearch: true },
                appsCount: 1,
                analyzedCount: 1
              });
            } else {
              setPageStatus({
                type: 'PAGE_STATUS_RESPONSE',
                mode: 'unsupported'
              });
            }
          }
        });
      }
    });
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    if (settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleUpdateSettings = (newSettings: Partial<ExtensionSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    chrome.runtime.sendMessage({ type: 'UPDATE_SETTINGS', settings: newSettings });
  };

  const handleClearCache = () => {
    chrome.runtime.sendMessage({ type: 'CLEAR_CACHE' }, (res) => {
      if (res && res.success) {
        alert('Cache cleared successfully!');
      }
    });
  };

  const handleRefresh = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.reload(tabs[0].id);
      }
    });
  };

  const handleExportCsv = () => {
    // Trigger CSV export on current page
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'EXPORT_CSV' });
      }
    });
  };

  return (
    <div className="min-h-[480px] p-4 bg-gray-50 dark:bg-[#202124] text-gray-900 dark:text-gray-100 flex flex-col font-sans">
      {/* Extension Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md">
            PS
          </div>
          <div>
            <h1 className="font-bold text-sm leading-none text-gray-900 dark:text-gray-100">
              {t.shortName}
            </h1>
            <p className="text-[10px] text-gray-400 mt-0.5">{t.tagline}</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('status')}
            className={`p-1.5 rounded-md transition-colors ${
              activeTab === 'status'
                ? 'bg-white dark:bg-[#2c2d30] text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
            title="Overview Status"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`p-1.5 rounded-md transition-colors ${
              activeTab === 'settings'
                ? 'bg-white dark:bg-[#2c2d30] text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
            title="Settings"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        {activeTab === 'status' ? (
          <Status
            mode={pageStatus.mode}
            query={pageStatus.context?.query || ''}
            appsCount={pageStatus.appsCount || 0}
            analyzedCount={pageStatus.analyzedCount || 0}
            t={t}
            onRefresh={handleRefresh}
            onExportCsv={handleExportCsv}
          />
        ) : (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onClearCache={handleClearCache}
            t={t}
          />
        )}
      </div>

      {/* Extension Footer */}
      <div className="pt-3 mt-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between text-[10px] text-gray-400">
        <span>v1.0.0 • Production Ready</span>
        <span>Local Processing</span>
      </div>
    </div>
  );
}
