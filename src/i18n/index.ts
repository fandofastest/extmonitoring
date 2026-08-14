import { en, Translations } from './en';
import { id } from './id';
import { LanguageOption } from '../types/settings';

export function getTranslations(lang: LanguageOption = 'system'): Translations {
  if (lang === 'id') return id;
  if (lang === 'en') return en;

  // System language check
  if (typeof navigator !== 'undefined') {
    const sysLang = (navigator.language || '').toLowerCase();
    if (sysLang.startsWith('id')) {
      return id;
    }
  }

  return en;
}
