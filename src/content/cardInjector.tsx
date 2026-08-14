import React from 'react';
import ReactDOM from 'react-dom/client';
import { PlayStoreApp } from '../types/app';
import { Translations } from '../i18n/en';
import { AppInsightCard } from '../components/AppInsightCard';
import injectedCss from '../styles/injected.css?inline';

const mountedRoots = new Map<HTMLElement, ReactDOM.Root>();

export function injectAppCardInsight(
  cardElement: HTMLElement,
  app: PlayStoreApp,
  t: Translations,
  onToggleCompare?: (app: PlayStoreApp) => void,
  isCompared?: boolean
): void {
  // Ensure Google Play card container doesn't clip injected widget
  cardElement.style.overflow = 'visible';
  cardElement.style.height = 'auto';
  cardElement.style.minHeight = 'auto';

  let hostContainer = (cardElement.parentElement?.querySelector<HTMLElement>(`.psa-shadow-host[data-pkg="${app.packageName}"]`)) ||
                      cardElement.querySelector<HTMLElement>('.psa-shadow-host');

  if (!hostContainer) {
    hostContainer = document.createElement('div');
    hostContainer.className = 'psa-shadow-host w-full block my-2';
    if (app.packageName) hostContainer.setAttribute('data-pkg', app.packageName);

    if (cardElement.tagName.toLowerCase() === 'a' && cardElement.parentElement) {
      cardElement.parentElement.appendChild(hostContainer);
    } else {
      cardElement.appendChild(hostContainer);
    }
  }

  let shadowRoot = hostContainer.shadowRoot;
  if (!shadowRoot) {
    shadowRoot = hostContainer.attachShadow({ mode: 'open' });

    // Inject styles
    const styleEl = document.createElement('style');
    styleEl.textContent = injectedCss;
    shadowRoot.appendChild(styleEl);

    // Inject Tailwind CDN link as fallback if inline css isn't fully processed
    const twLink = document.createElement('link');
    twLink.rel = 'stylesheet';
    twLink.href = 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
    shadowRoot.appendChild(twLink);
  }

  let rootContainer = shadowRoot.querySelector<HTMLElement>('#psa-card-root');
  if (!rootContainer) {
    rootContainer = document.createElement('div');
    rootContainer.id = 'psa-card-root';
    shadowRoot.appendChild(rootContainer);
  }

  let root = mountedRoots.get(hostContainer);
  if (!root) {
    root = ReactDOM.createRoot(rootContainer);
    mountedRoots.set(hostContainer, root);
  }

  root.render(
    <React.StrictMode>
      <AppInsightCard
        app={app}
        t={t}
        onToggleCompare={onToggleCompare}
        isCompared={isCompared}
      />
    </React.StrictMode>
  );
}

export function removeAllInjectedCardInsights(): void {
  mountedRoots.forEach((root, host) => {
    try {
      root.unmount();
    } catch {
      // Ignore unmount error
    }
    host.remove();
  });
  mountedRoots.clear();
}
