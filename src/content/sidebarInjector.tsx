import React from 'react';
import ReactDOM from 'react-dom/client';
import { PlayStoreApp, SortField, FilterOptions } from '../types/app';
import { Translations } from '../i18n/en';
import { AnalyzerToolbar } from '../components/AnalyzerToolbar';
import { ComparisonTable } from '../components/ComparisonTable';
import { AppDetailPanel } from '../components/AppDetailPanel';
import injectedCss from '../styles/injected.css?inline';

let toolbarRoot: ReactDOM.Root | null = null;
let detailPanelRoot: ReactDOM.Root | null = null;

export function injectAnalyzerToolbar(
  query: string,
  detectedCount: number,
  analyzedCount: number,
  apps: PlayStoreApp[],
  currentSort: SortField,
  onSortChange: (field: SortField) => void,
  filters: FilterOptions,
  onFilterChange: (filters: FilterOptions) => void,
  onRefresh: () => void,
  onExportCsv: () => void,
  comparedApps: PlayStoreApp[],
  onOpenCompare: () => void,
  onCloseCompare: () => void,
  onClearCompare: () => void,
  isCompareOpen: boolean,
  t: Translations
): void {
  // Find injection target on search page (main content container, header, or body)
  const targetContainer = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;

  let hostContainer = document.getElementById('psa-toolbar-host');
  if (!hostContainer) {
    hostContainer = document.createElement('div');
    hostContainer.id = 'psa-toolbar-host';
    if (targetContainer.firstChild) {
      targetContainer.insertBefore(hostContainer, targetContainer.firstChild);
    } else {
      targetContainer.appendChild(hostContainer);
    }
  }

  let shadowRoot = hostContainer.shadowRoot;
  if (!shadowRoot) {
    shadowRoot = hostContainer.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = injectedCss;
    shadowRoot.appendChild(styleEl);

    const twLink = document.createElement('link');
    twLink.rel = 'stylesheet';
    twLink.href = 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
    shadowRoot.appendChild(twLink);
  }

  let rootContainer = shadowRoot.querySelector<HTMLElement>('#psa-toolbar-root');
  if (!rootContainer) {
    rootContainer = document.createElement('div');
    rootContainer.id = 'psa-toolbar-root';
    shadowRoot.appendChild(rootContainer);
  }

  if (!toolbarRoot) {
    toolbarRoot = ReactDOM.createRoot(rootContainer);
  }

  toolbarRoot.render(
    <React.StrictMode>
      <AnalyzerToolbar
        query={query}
        detectedCount={detectedCount}
        analyzedCount={analyzedCount}
        apps={apps}
        currentSort={currentSort}
        onSortChange={onSortChange}
        filters={filters}
        onFilterChange={onFilterChange}
        onRefresh={onRefresh}
        onExportCsv={onExportCsv}
        onOpenCompare={onOpenCompare}
        comparedCount={comparedApps.length}
        t={t}
      />
      {isCompareOpen && (
        <ComparisonTable
          apps={comparedApps}
          t={t}
          onClose={onCloseCompare}
          onClear={onClearCompare}
        />
      )}
    </React.StrictMode>
  );
}

export function injectAppDetailPanel(app: PlayStoreApp, t: Translations, onRefresh: () => void): void {
  let hostContainer = document.getElementById('psa-detail-panel-host');
  if (!hostContainer) {
    hostContainer = document.createElement('div');
    hostContainer.id = 'psa-detail-panel-host';
    document.body.appendChild(hostContainer);
  }

  let shadowRoot = hostContainer.shadowRoot;
  if (!shadowRoot) {
    shadowRoot = hostContainer.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = injectedCss;
    shadowRoot.appendChild(styleEl);

    const twLink = document.createElement('link');
    twLink.rel = 'stylesheet';
    twLink.href = 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
    shadowRoot.appendChild(twLink);
  }

  let rootContainer = shadowRoot.querySelector<HTMLElement>('#psa-detail-root');
  if (!rootContainer) {
    rootContainer = document.createElement('div');
    rootContainer.id = 'psa-detail-root';
    shadowRoot.appendChild(rootContainer);
  }

  if (!detailPanelRoot) {
    detailPanelRoot = ReactDOM.createRoot(rootContainer);
  }

  detailPanelRoot.render(
    <React.StrictMode>
      <AppDetailPanel app={app} t={t} onRefresh={onRefresh} />
    </React.StrictMode>
  );
}

export function removeAnalyzerToolbar(): void {
  if (toolbarRoot) {
    try { toolbarRoot.unmount(); } catch {}
    toolbarRoot = null;
  }
  document.getElementById('psa-toolbar-host')?.remove();
}

export function removeAppDetailPanel(): void {
  if (detailPanelRoot) {
    try { detailPanelRoot.unmount(); } catch {}
    detailPanelRoot = null;
  }
  document.getElementById('psa-detail-panel-host')?.remove();
}
