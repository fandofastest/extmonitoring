export type NavigationCallback = (newUrl: string) => void;

export class NavigationObserver {
  private lastUrl: string;
  private callback: NavigationCallback;
  private timer: number | null = null;

  constructor(callback: NavigationCallback) {
    this.lastUrl = window.location.href;
    this.callback = callback;
  }

  public start(): void {
    const handleUrlChange = () => {
      const currentUrl = window.location.href;
      if (currentUrl !== this.lastUrl) {
        this.lastUrl = currentUrl;
        this.callback(currentUrl);
      }
    };

    window.addEventListener('popstate', handleUrlChange);

    // Monkey patch history.pushState and replaceState safely
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handleUrlChange();
    };

    history.replaceState = function (...args) {
      originalReplaceState.apply(this, args);
      handleUrlChange();
    };

    // Polling fallback every 1000ms in case SPA router uses internal state without history events
    this.timer = window.setInterval(handleUrlChange, 1000);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
