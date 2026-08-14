import { PlayStoreApp } from '../types/app';
import { DEFAULT_SETTINGS } from '../types/settings';

interface CacheEntry {
  data: PlayStoreApp;
  cachedAt: number;
}

const memoryCache = new Map<string, CacheEntry>();
const CACHE_PREFIX = 'psa_cache_';

/**
 * Checks if chrome.storage.local is available
 */
function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
}

export async function getCachedApp(packageName: string, maxAgeMs: number = DEFAULT_SETTINGS.cacheDurationMs): Promise<PlayStoreApp | null> {
  if (!packageName) return null;

  try {
    let entry: CacheEntry | undefined = memoryCache.get(packageName);

    if (hasChromeStorage()) {
      const key = `${CACHE_PREFIX}${packageName}`;
      const result = await chrome.storage.local.get(key);
      if (result && result[key]) {
        entry = result[key] as CacheEntry;
      }
    }

    if (entry && entry.cachedAt && entry.data) {
      const age = Date.now() - entry.cachedAt;
      const isComplete = Boolean(
        entry.data.installRange &&
        entry.data.installRange !== 'N/A' &&
        entry.data.installRange !== '0+' &&
        entry.data.developer &&
        entry.data.developer !== 'N/A' &&
        entry.data.firstAvailable &&
        entry.data.appAge &&
        entry.data.appAge !== 'Unknown'
      );

      if (age < maxAgeMs && isComplete) {
        return entry.data;
      } else {
        // Purge incomplete, 0+ or expired cache entry
        memoryCache.delete(packageName);
        if (hasChromeStorage()) {
          chrome.storage.local.remove(`${CACHE_PREFIX}${packageName}`).catch(() => {});
        }
      }
    }
  } catch {
    // Ignore error
  }

  return null;
}

export async function setCachedApp(app: PlayStoreApp): Promise<void> {
  if (!app.packageName) return;

  const entry: CacheEntry = {
    data: app,
    cachedAt: Date.now()
  };

  memoryCache.set(app.packageName, entry);

  if (hasChromeStorage()) {
    try {
      const key = `${CACHE_PREFIX}${app.packageName}`;
      await chrome.storage.local.set({ [key]: entry });
    } catch (err) {
      console.warn('[PS Analyzer] Storage write error:', err);
    }
  }
}

export async function clearAllAppCache(): Promise<boolean> {
  memoryCache.clear();
  if (hasChromeStorage()) {
    try {
      const all = await chrome.storage.local.get(null);
      const keysToRemove = Object.keys(all).filter(k => k.startsWith(CACHE_PREFIX));
      if (keysToRemove.length > 0) {
        await chrome.storage.local.remove(keysToRemove);
      }
      return true;
    } catch (err) {
      console.error('[PS Analyzer] Storage clear error:', err);
      return false;
    }
  }
  return true;
}
