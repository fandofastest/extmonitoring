export type LanguageOption = 'system' | 'en' | 'id';
export type ThemeOption = 'system' | 'light' | 'dark';

export interface ExtensionSettings {
  language: LanguageOption;
  theme: ThemeOption;
  cacheDurationMs: number; // Duration in milliseconds (default 24h)
  maxConcurrentRequests: number; // 1, 2, or 3 (default 3)
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  language: 'system',
  theme: 'system',
  cacheDurationMs: 24 * 60 * 60 * 1000, // 24 hours
  maxConcurrentRequests: 3
};

export const CACHE_DURATION_OPTIONS = [
  { label: '1 hour', ms: 1 * 60 * 60 * 1000 },
  { label: '6 hours', ms: 6 * 60 * 60 * 1000 },
  { label: '24 hours', ms: 24 * 60 * 60 * 1000 },
  { label: '3 days', ms: 3 * 24 * 60 * 60 * 1000 },
  { label: '7 days', ms: 7 * 24 * 60 * 60 * 1000 },
];
