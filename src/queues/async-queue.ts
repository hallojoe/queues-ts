import { Queue } from "./queue.js";
import type { DequeueResult } from "./shared.js";

export class AsyncQueue<T> {
  private readonly items = new Queue<T>();
  private readonly resolvers = new Queue<(item: T) => void>();

  get size(): number {
    return this.items.size;
  }

  get pending(): number {
    return this.resolvers.size;
  }

  enqueue(item: T): void {
    const resolve = this.resolvers.dequeue();

    if (resolve) {
      resolve(item);
      return;
    }

    this.items.enqueue(item);
  }

  dequeue(): Promise<T> {
    if (this.items.size > 0) {
      return Promise.resolve(this.items.dequeue() as T);
    }

    return new Promise<T>((resolve) => {
      this.resolvers.enqueue(resolve);
    });
  }

  tryDequeue(): DequeueResult<T> {
    return this.items.tryDequeue();
  }

  clear(): void {
    this.items.clear();
  }
}
