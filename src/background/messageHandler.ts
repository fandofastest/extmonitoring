import { ExtensionMessage } from '../types/messages';
import { globalRequestQueue } from './requestQueue';
import { getCachedApp, setCachedApp, clearAllAppCache } from '../storage/appCache';
import { getExtensionSettings, updateExtensionSettings } from '../storage/settingsStorage';
import { parseAppDetailHtml } from '../content/playStoreParser';

export async function handleExtensionMessage(
  message: ExtensionMessage,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): Promise<boolean> {
  switch (message.type) {
    case 'GET_APP_METADATA': {
      const { packageName, forceRefresh } = message;

      (async () => {
        try {
          const settings = await getExtensionSettings();
          globalRequestQueue.setConcurrency(settings.maxConcurrentRequests);

          if (!forceRefresh) {
            const cached = await getCachedApp(packageName, settings.cacheDurationMs);
            if (cached) {
              sendResponse({ type: 'APP_METADATA_RESPONSE', packageName, data: cached });
              return;
            }
          }

          // Enqueue task to fetch background app page
          const fetchedData = await globalRequestQueue.enqueue(async () => {
            const url = `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}&hl=en`;
            const resp = await fetch(url);

            if (!resp.ok) {
              throw new Error(`HTTP error ${resp.status}`);
            }

            const html = await resp.text();
            const appData = parseAppDetailHtml(html, packageName);
            await setCachedApp(appData);
            return appData;
          });

          sendResponse({ type: 'APP_METADATA_RESPONSE', packageName, data: fetchedData });
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : String(err);
          console.warn(`[PS Analyzer] Failed fetching metadata for ${packageName}:`, errMsg);
          sendResponse({ type: 'APP_METADATA_RESPONSE', packageName, data: null, error: errMsg });
        }
      })();

      return true; // Keep channel open for async response
    }

    case 'CLEAR_CACHE': {
      (async () => {
        const success = await clearAllAppCache();
        sendResponse({ type: 'CACHE_CLEARED', success });
      })();
      return true;
    }

    case 'GET_SETTINGS': {
      (async () => {
        const settings = await getExtensionSettings();
        sendResponse({ type: 'SETTINGS_RESPONSE', settings });
      })();
      return true;
    }

    case 'UPDATE_SETTINGS': {
      (async () => {
        const updated = await updateExtensionSettings(message.settings);
        sendResponse({ type: 'SETTINGS_UPDATED', settings: updated });
      })();
      return true;
    }

    default:
      return false;
  }
}
