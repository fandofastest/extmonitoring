import { detectPlayStorePage } from './searchPageDetector';
import { getSearchResults } from './searchResultParser';
import { fetchAppMetadataBackground } from './appMetadataFetcher';
import { injectAppCardInsight, removeAllInjectedCardInsights } from './cardInjector';
import { injectAnalyzerToolbar, removeAnalyzerToolbar, injectAppDetailPanel, removeAppDetailPanel } from './sidebarInjector';
import { PlayStoreMutationObserver } from './mutationObserver';
import { NavigationObserver } from './navigationObserver';
import { PlayStoreApp, SortField, FilterOptions } from '../types/app';
import { getTranslations } from '../i18n';
import { exportAppsToCsv } from '../utils/csvExporter';
import { getExtensionSettings } from '../storage/settingsStorage';
import { PageStatusResponseMessage } from '../types/messages';
import { extractPackageName } from '../utils/urlUtils';

// Global state
let currentMode: 'search' | 'app_detail' | 'unsupported' = 'unsupported';
let currentQuery = '';
let processedPackages = new Set<string>();
let detectedAppsMap = new Map<string, PlayStoreApp>();
let cardElementsMap = new Map<string, HTMLElement>();
let currentSort: SortField = 'original';
let currentFilters: FilterOptions = { minInstalls: 0, minRating: 0 };
let comparedAppsMap = new Map<string, PlayStoreApp>();
let isCompareOpen = false;

let mutationObserver: PlayStoreMutationObserver | null = null;
let navigationObserver: NavigationObserver | null = null;

async function initContentScript() {
  const settings = await getExtensionSettings();

  // Set dark mode class on document element based on theme setting or system preference
  if (settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  const { mode, context } = detectPlayStorePage();
  currentMode = mode;
  currentQuery = context.query || '';

  if (mode === 'search') {
    removeAppDetailPanel();
    await analyzeSearchPage();
  } else if (mode === 'app_detail') {
    removeAllInjectedCardInsights();
    removeAnalyzerToolbar();
    await analyzeAppDetailPage();
  } else {
    removeAllInjectedCardInsights();
    removeAnalyzerToolbar();
    removeAppDetailPanel();
  }
}

async function analyzeSearchPage() {
  const settings = await getExtensionSettings();
  const t = getTranslations(settings.language);

  const rawCards = getSearchResults();

  rawCards.forEach(({ element, app }) => {
    if (!app.packageName) return;

    if (!detectedAppsMap.has(app.packageName)) {
      detectedAppsMap.set(app.packageName, app);
    }
    cardElementsMap.set(app.packageName, element);

    // Inject PS Analyzer card widget immediately on discovery
    const currentApp = detectedAppsMap.get(app.packageName) || app;
    injectAppCardInsight(
      element,
      currentApp,
      t,
      (appToCompare) => toggleCompareApp(appToCompare, t),
      comparedAppsMap.has(app.packageName)
    );
  });

  updateToolbar(t);

  // Process newly detected packages concurrently governed by queue concurrency limit
  const unanalyzedPkgs = Array.from(detectedAppsMap.keys()).filter(pkg => !processedPackages.has(pkg));
  unanalyzedPkgs.forEach(pkg => processedPackages.add(pkg));

  unanalyzedPkgs.forEach(async (pkg) => {
    const existingApp = detectedAppsMap.get(pkg);
    const element = cardElementsMap.get(pkg);

    if (!existingApp || !element) return;

    // Fetch complete metadata from background worker (force refresh if info is missing)
    const needsFreshFetch = !existingApp.installRange || existingApp.installRange === 'N/A' || !existingApp.appAge || existingApp.appAge === 'Unknown';
    const fullMeta = await fetchAppMetadataBackground(pkg, needsFreshFetch);

    if (fullMeta) {
      const updatedApp: PlayStoreApp = {
        ...existingApp,
        name: fullMeta.name || existingApp.name,
        developer: (fullMeta.developer && fullMeta.developer !== 'N/A') ? fullMeta.developer : existingApp.developer,
        category: (fullMeta.category && fullMeta.category !== 'N/A') ? fullMeta.category : existingApp.category,
        icon: fullMeta.icon || existingApp.icon,
        installRange: (fullMeta.installRange && fullMeta.installRange !== 'N/A') ? fullMeta.installRange : existingApp.installRange,
        minimumInstall: fullMeta.minimumInstall ?? existingApp.minimumInstall,
        rating: fullMeta.rating ?? existingApp.rating,
        reviewCount: fullMeta.reviewCount ?? existingApp.reviewCount,
        firstAvailable: fullMeta.firstAvailable || existingApp.firstAvailable,
        appAge: (fullMeta.appAge && fullMeta.appAge !== 'Unknown' && fullMeta.appAge !== 'Age unavailable') ? fullMeta.appAge : existingApp.appAge,
        lastUpdated: fullMeta.lastUpdated || existingApp.lastUpdated,
        version: fullMeta.version || existingApp.version,
        size: fullMeta.size || existingApp.size,
        price: fullMeta.price || existingApp.price,
        containsAds: fullMeta.containsAds ?? existingApp.containsAds,
        inAppPurchases: fullMeta.inAppPurchases ?? existingApp.inAppPurchases,
        rank: existingApp.rank
      };

      detectedAppsMap.set(pkg, updatedApp);

      if (element) {
        injectAppCardInsight(
          element,
          updatedApp,
          t,
          (appToCompare) => toggleCompareApp(appToCompare, t),
          comparedAppsMap.has(pkg)
        );
      }

      updateToolbar(t);
      applySortingAndFiltering();
    }
  });

  applySortingAndFiltering();
}

async function analyzeAppDetailPage() {
  const settings = await getExtensionSettings();
  const t = getTranslations(settings.language);

  const pkg = extractPackageName(window.location.href);
  if (!pkg) return;

  const fullMeta = await fetchAppMetadataBackground(pkg, false);
  if (fullMeta) {
    injectAppDetailPanel(fullMeta, t, async () => {
      const refreshed = await fetchAppMetadataBackground(pkg, true);
      if (refreshed) injectAppDetailPanel(refreshed, t, () => {});
    });
  }
}

function updateToolbar(t: ReturnType<typeof getTranslations>) {
  const appsList = Array.from(detectedAppsMap.values());
  const analyzedCount = appsList.filter(a => processedPackages.has(a.packageName || '')).length;

  injectAnalyzerToolbar(
    currentQuery,
    appsList.length,
    analyzedCount,
    appsList,
    currentSort,
    (newSort) => {
      currentSort = newSort;
      applySortingAndFiltering();
      updateToolbar(t);
    },
    currentFilters,
    (newFilters) => {
      currentFilters = newFilters;
      applySortingAndFiltering();
      updateToolbar(t);
    },
    () => handleRefresh(t),
    () => handleExportCsv(),
    Array.from(comparedAppsMap.values()),
    () => {
      isCompareOpen = true;
      updateToolbar(t);
    },
    () => {
      isCompareOpen = false;
      updateToolbar(t);
    },
    () => {
      comparedAppsMap.clear();
      updateToolbar(t);
    },
    isCompareOpen,
    t
  );
}

function toggleCompareApp(app: PlayStoreApp, t: ReturnType<typeof getTranslations>) {
  if (!app.packageName) return;
  if (comparedAppsMap.has(app.packageName)) {
    comparedAppsMap.delete(app.packageName);
  } else {
    comparedAppsMap.set(app.packageName, app);
  }
  updateToolbar(t);
}

async function handleRefresh(t: ReturnType<typeof getTranslations>) {
  processedPackages.clear();
  const pkgs = Array.from(detectedAppsMap.keys());
  for (const pkg of pkgs) {
    const refreshed = await fetchAppMetadataBackground(pkg, true);
    if (refreshed) {
      const current = detectedAppsMap.get(pkg);
      const updated = { ...current, ...refreshed, rank: current?.rank };
      detectedAppsMap.set(pkg, updated);

      const element = cardElementsMap.get(pkg);
      if (element) {
        injectAppCardInsight(
          element,
          updated,
          t,
          (appToCompare) => toggleCompareApp(appToCompare, t),
          comparedAppsMap.has(pkg)
        );
      }
    }
    processedPackages.add(pkg);
  }
  updateToolbar(t);
  applySortingAndFiltering();
}

function handleExportCsv() {
  const appsList = Array.from(detectedAppsMap.values());
  exportAppsToCsv(appsList, currentQuery || 'apps');
}

function applySortingAndFiltering() {
  const appsList = Array.from(detectedAppsMap.values());

  // Filter apps
  const filteredApps = appsList.filter(app => {
    if (currentFilters.minInstalls > 0 && (app.minimumInstall || 0) < currentFilters.minInstalls) {
      return false;
    }
    if (currentFilters.minRating > 0 && (app.rating || 0) < currentFilters.minRating) {
      return false;
    }
    return true;
  });

  // Sort apps
  const sortedApps = [...filteredApps].sort((a, b) => {
    if (currentSort === 'installs') {
      return (b.minimumInstall || 0) - (a.minimumInstall || 0);
    }
    if (currentSort === 'rating') {
      return (b.rating || 0) - (a.rating || 0);
    }
    if (currentSort === 'reviews') {
      return (b.reviewCount || 0) - (a.reviewCount || 0);
    }
    if (currentSort === 'age') {
      const timeA = a.firstAvailable ? new Date(a.firstAvailable).getTime() : 0;
      const timeB = b.firstAvailable ? new Date(b.firstAvailable).getTime() : 0;
      return timeB - timeA;
    }
    if (currentSort === 'updated') {
      const timeA = a.lastUpdated ? new Date(a.lastUpdated).getTime() : 0;
      const timeB = b.lastUpdated ? new Date(b.lastUpdated).getTime() : 0;
      return timeB - timeA;
    }
    return (a.rank || 0) - (b.rank || 0); // Original rank
  });

  // Hide / show & reorder card elements in DOM if sorting or filtering is active
  cardElementsMap.forEach((element, pkg) => {
    const isVisible = sortedApps.some(app => app.packageName === pkg);
    element.style.display = isVisible ? '' : 'none';
  });

  if (currentSort !== 'original' && sortedApps.length > 0) {
    const parentContainer = cardElementsMap.values().next().value?.parentElement;
    if (parentContainer) {
      sortedApps.forEach(app => {
        if (!app.packageName) return;
        const el = cardElementsMap.get(app.packageName);
        if (el) parentContainer.appendChild(el);
      });
    }
  }
}

// Navigation & Mutation Listeners
function setupObservers() {
  navigationObserver = new NavigationObserver(() => {
    processedPackages.clear();
    detectedAppsMap.clear();
    cardElementsMap.clear();
    removeAllInjectedCardInsights();
    removeAnalyzerToolbar();
    removeAppDetailPanel();
    initContentScript();
  });
  navigationObserver.start();

  mutationObserver = new PlayStoreMutationObserver(() => {
    if (currentMode === 'search') {
      analyzeSearchPage();
    }
  }, 400);
  mutationObserver.start();
}

// Listen to Chrome runtime messages (from Popup)
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_CURRENT_PAGE_STATUS') {
    const response: PageStatusResponseMessage = {
      type: 'PAGE_STATUS_RESPONSE',
      mode: currentMode,
      context: {
        query: currentQuery,
        category: 'apps',
        language: 'en',
        country: null,
        isAppSearch: currentMode === 'search'
      },
      appsCount: detectedAppsMap.size,
      analyzedCount: processedPackages.size
    };
    sendResponse(response);
    return true;
  }
  return false;
});

// Start initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initContentScript();
    setupObservers();
  });
} else {
  initContentScript();
  setupObservers();
}
