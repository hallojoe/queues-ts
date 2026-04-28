import { Queue } from "./queue.js";

export type WorkQueueOptions<T> = {
  concurrency: number;
  worker: (item: T) => Promise<void> | void;
};

type WorkQueueItem<T> = {
  item: T;
  resolve: () => void;
  reject: (error: unknown) => void;
};

export class WorkQueue<T> {
  private readonly items = new Queue<WorkQueueItem<T>>();
  private readonly idleResolvers = new Set<() => void>();
  private readonly concurrency: number;
  private readonly worker: (item: T) => Promise<void> | void;
  private activeCount = 0;

  constructor(options: WorkQueueOptions<T>) {
    if (!Number.isInteger(options.concurrency) || options.concurrency < 1) {
      throw new RangeError("Concurrency must be a positive integer.");
    }

    this.concurrency = options.concurrency;
    this.worker = options.worker;
  }

  get size(): number {
    return this.items.size;
  }

  get active(): number {
    return this.activeCount;
  }

  get pending(): number {
    return this.items.size;
  }

  enqueue(item: T): Promise<void> {
    const promise = new Promise<void>((resolve, reject) => {
      this.items.enqueue({ item, resolve, reject });
    });

    this.startAvailableWork();

    return promise;
  }

  clear(): void {
    let next = this.items.tryDequeue();

    while (next.ok) {
      next.value.reject(new Error("WorkQueue item cleared."));
      next = this.items.tryDequeue();
    }

    this.resolveIdleIfNeeded();
  }

  onIdle(): Promise<void> {
    if (this.activeCount === 0 && this.items.size === 0) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      this.idleResolvers.add(resolve);
    });
  }

  private startAvailableWork(): void {
    while (this.activeCount < this.concurrency) {
      const next = this.items.tryDequeue();

      if (!next.ok) {
        break;
      }

      this.activeCount += 1;
      void this.runItem(next.value);
    }
  }

  private async runItem(workItem: WorkQueueItem<T>): Promise<void> {
    try {
      await this.worker(workItem.item);
      workItem.resolve();
    } catch (error) {
      workItem.reject(error);
    } finally {
      this.activeCount -= 1;
      this.startAvailableWork();
      this.resolveIdleIfNeeded();
    }
  }

  private resolveIdleIfNeeded(): void {
    if (this.activeCount > 0 || this.items.size > 0) {
      return;
    }

    for (const resolve of this.idleResolvers) {
      resolve();
    }

    this.idleResolvers.clear();
  }
}
