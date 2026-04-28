import { EMPTY_DEQUEUE_RESULT, type DequeueResult } from "./shared.js";

export class Rotation<T> {
  private readonly items: T[] = [];
  private index = 0;

  get size(): number {
    return this.items.length;
  }

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }

    const item = this.items[this.index]!;
    this.index += 1;

    if (this.index === this.items.length) {
      this.index = 0;
    }

    return item;
  }

  tryDequeue(): DequeueResult<T> {
    if (this.items.length === 0) {
      return EMPTY_DEQUEUE_RESULT;
    }

    const item = this.items[this.index]!;
    this.index += 1;

    if (this.index === this.items.length) {
      this.index = 0;
    }

    return { ok: true, value: item };
  }

  peek(): T | undefined {
    return this.items[this.index];
  }

  clear(): void {
    this.items.length = 0;
    this.index = 0;
  }
}
