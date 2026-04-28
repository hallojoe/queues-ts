import { Queue } from "./queue.js";
import type { DequeueResult } from "./shared.js";

export class MultiQueue<TKey, TValue> {
  private readonly queues = new Map<TKey, Queue<TValue>>();
  private itemCount = 0;

  get size(): number {
    return this.itemCount;
  }

  get keyCount(): number {
    return this.queues.size;
  }

  enqueue(key: TKey, value: TValue): void {
    let queue = this.queues.get(key);

    if (!queue) {
      queue = new Queue<TValue>();
      this.queues.set(key, queue);
    }

    queue.enqueue(value);
    this.itemCount += 1;
  }

  dequeue(key: TKey): TValue | undefined {
    const queue = this.queues.get(key);

    if (!queue) {
      return undefined;
    }

    const previousSize = queue.size;
    const value = queue.dequeue();

    if (previousSize > 0) {
      this.itemCount -= 1;
    }

    this.deleteIfEmpty(key, queue);

    return value;
  }

  tryDequeue(key: TKey): DequeueResult<TValue> {
    const queue = this.queues.get(key);

    if (!queue) {
      return { ok: false };
    }

    const result = queue.tryDequeue();

    if (result.ok) {
      this.itemCount -= 1;
    }

    this.deleteIfEmpty(key, queue);

    return result;
  }

  peek(key: TKey): TValue | undefined {
    return this.queues.get(key)?.peek();
  }

  clear(key?: TKey): void {
    if (arguments.length === 0) {
      this.queues.clear();
      this.itemCount = 0;
      return;
    }

    const queue = this.queues.get(key as TKey);

    if (!queue) {
      return;
    }

    this.itemCount -= queue.size;
    this.queues.delete(key as TKey);
  }

  keys(): IterableIterator<TKey> {
    return this.queues.keys();
  }

  private deleteIfEmpty(key: TKey, queue: Queue<TValue>): void {
    if (queue.size === 0) {
      this.queues.delete(key);
    }
  }
}
