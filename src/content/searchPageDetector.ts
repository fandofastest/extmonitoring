import { SearchPageContext } from '../types/app';

export function detectPlayStorePage(): { mode: 'search' | 'app_detail' | 'unsupported'; context: SearchPageContext } {
  const url = new URL(window.location.href);
  const path = url.pathname;
  const params = url.searchParams;

  const query = params.get('q');
  const category = params.get('c');
  const language = params.get('hl') || (navigator.language ? navigator.language.split('-')[0] : 'en');
  const country = params.get('gl');

  // Check Search Mode: /store/search
  if (path.includes('/store/search')) {
    return {
      mode: 'search',
      context: {
        query: query || '',
        category: category || 'apps',
        language,
        country,
        isAppSearch: true
      }
    };
  }

  // Check App Detail Mode: /store/apps/details
  if (path.includes('/store/apps/details')) {
    return {
      mode: 'app_detail',
      context: {
        query: null,
        category: null,
        language,
        country,
        isAppSearch: true
      }
    };
  }

  return {
    mode: 'unsupported',
    context: {
      query: null,
      category: null,
      language,
      country,
      isAppSearch: false
    }
  };
}
