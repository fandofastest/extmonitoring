type Task<T> = () => Promise<T>;

interface QueueItem<T> {
  task: Task<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
  retries: number;
}

export class RequestQueue {
  private concurrency: number;
  private activeCount: number = 0;
  private queue: QueueItem<unknown>[] = [];

  constructor(concurrency: number = 3) {
    this.concurrency = concurrency;
  }

  public setConcurrency(concurrency: number): void {
    this.concurrency = Math.max(1, Math.min(5, concurrency));
    this.processQueue();
  }

  public enqueue<T>(task: Task<T>, retries: number = 2): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        task: task as Task<unknown>,
        resolve: resolve as (value: unknown) => void,
        reject,
        retries
      });
      this.processQueue();
    });
  }

  private processQueue(): void {
    while (this.activeCount < this.concurrency && this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) break;

      this.activeCount++;
      this.executeItem(item);
    }
  }

  private async executeItem(item: QueueItem<unknown>): Promise<void> {
    try {
      const result = await item.task();
      item.resolve(result);
    } catch (err) {
      if (item.retries > 0) {
        // Exponential backoff retry e.g. 500ms
        const delay = (3 - item.retries) * 500;
        await new Promise(r => setTimeout(r, delay));
        item.retries--;
        this.queue.unshift(item);
      } else {
        item.reject(err);
      }
    } finally {
      this.activeCount--;
      this.processQueue();
    }
  }
}

export const globalRequestQueue = new RequestQueue(3);
