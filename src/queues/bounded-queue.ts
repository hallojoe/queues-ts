import { Queue } from "./queue.js";
import type { DequeueResult } from "./shared.js";

export type BoundedQueueOverflow = "throw" | "drop-oldest" | "drop-newest";

export class BoundedQueue<T> {
  private readonly items: Queue<T>;
  private readonly overflow: BoundedQueueOverflow;

  constructor(
    readonly capacity: number,
    overflow: BoundedQueueOverflow = "throw",
  ) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError("Capacity must be a positive integer.");
    }

    this.items = new Queue<T>(capacity);
    this.overflow = overflow;
  }

  get size(): number {
    return this.items.size;
  }

  get isFull(): boolean {
    return this.items.size === this.capacity;
  }

  enqueue(item: T): boolean {
    if (this.items.size < this.capacity) {
      this.items.enqueue(item);
      return true;
    }

    if (this.overflow === "drop-newest") {
      return false;
    }

    if (this.overflow === "drop-oldest") {
      this.items.dequeue();
      this.items.enqueue(item);
      return true;
    }

    throw new RangeError("BoundedQueue capacity exceeded.");
  }

  dequeue(): T | undefined {
    return this.items.dequeue();
  }

  tryDequeue(): DequeueResult<T> {
    return this.items.tryDequeue();
  }

  peek(): T | undefined {
    return this.items.peek();
  }

  clear(): void {
    this.items.clear();
  }
}
