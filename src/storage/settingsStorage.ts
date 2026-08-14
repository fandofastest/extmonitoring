import { ExtensionSettings, DEFAULT_SETTINGS } from '../types/settings';

const SETTINGS_KEY = 'psa_settings';
let inMemorySettings: ExtensionSettings = { ...DEFAULT_SETTINGS };

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
}

export async function getExtensionSettings(): Promise<ExtensionSettings> {
  if (hasChromeStorage()) {
    try {
      const res = await chrome.storage.local.get(SETTINGS_KEY);
      if (res && res[SETTINGS_KEY]) {
        inMemorySettings = { ...DEFAULT_SETTINGS, ...res[SETTINGS_KEY] };
        return inMemorySettings;
      }
    } catch {
      // Ignore extension context invalidation during extension reloads
    }
  }
  return inMemorySettings;
}

export async function updateExtensionSettings(newSettings: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await getExtensionSettings();
  const updated: ExtensionSettings = { ...current, ...newSettings };
  inMemorySettings = updated;

  if (hasChromeStorage()) {
    try {
      await chrome.storage.local.set({ [SETTINGS_KEY]: updated });
    } catch (err) {
      console.error('[PS Analyzer] Settings write error:', err);
    }
  }

  return updated;
}
