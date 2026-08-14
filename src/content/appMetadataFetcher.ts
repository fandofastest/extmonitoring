import { PlayStoreApp } from '../types/app';
import { GetAppMetadataMessage, AppMetadataResponseMessage } from '../types/messages';
import { parseAppDetailHtml } from './playStoreParser';

export async function fetchAppMetadataBackground(packageName: string, forceRefresh: boolean = false): Promise<PlayStoreApp | null> {
  if (!packageName) return null;

  // Primary: background Service Worker request queue
  const bgData = await new Promise<PlayStoreApp | null>((resolve) => {
    try {
      const msg: GetAppMetadataMessage = {
        type: 'GET_APP_METADATA',
        packageName,
        forceRefresh
      };

      chrome.runtime.sendMessage(msg, (response: AppMetadataResponseMessage) => {
        if (chrome.runtime.lastError || !response || !response.data) {
          resolve(null);
          return;
        }
        resolve(response.data);
      });
    } catch {
      resolve(null);
    }
  });

  // If background worker succeeded and returned install info, return immediately
  if (bgData && bgData.installRange && bgData.installRange !== 'N/A') {
    return bgData;
  }

  // Direct Fallback: fetch directly in content script (enabled by host_permissions in Manifest V3)
  try {
    const url = `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}&hl=en`;
    const resp = await fetch(url);
    if (resp.ok) {
      const html = await resp.text();
      const directParsed = parseAppDetailHtml(html, packageName);
      if (directParsed && directParsed.installRange && directParsed.installRange !== 'N/A') {
        return directParsed;
      }
    }
  } catch {
    // Silent catch if webpage fetch is blocked by CORS
  }

  return bgData;
}
