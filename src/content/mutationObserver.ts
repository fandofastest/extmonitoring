export type MutationCallback = () => void;

export class PlayStoreMutationObserver {
  private observer: MutationObserver | null = null;
  private debounceTimer: number | null = null;
  private callback: MutationCallback;
  private delay: number;

  constructor(callback: MutationCallback, delayMs: number = 400) {
    this.callback = callback;
    this.delay = delayMs;
  }

  public start(): void {
    if (this.observer) return;

    this.observer = new MutationObserver((mutations) => {
      let isRelevant = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          isRelevant = true;
          break;
        }
      }

      if (isRelevant) {
        this.triggerDebounced();
      }
    });

    const targetNode = document.querySelector('main') || document.body;
    this.observer.observe(targetNode, {
      childList: true,
      subtree: true
    });
  }

  public stop(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private triggerDebounced(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = window.setTimeout(() => {
      this.callback();
    }, this.delay);
  }
}
