import { EMPTY_DEQUEUE_RESULT, type DequeueResult } from "../queues/shared.js";

export class Stack<T> {
  private readonly items: T[] = [];

  get size(): number {
    return this.items.length;
  }

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  tryPop(): DequeueResult<T> {
    if (this.items.length === 0) {
      return EMPTY_DEQUEUE_RESULT;
    }

    return { ok: true, value: this.items.pop() as T };
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  clear(): void {
    this.items.length = 0;
  }
}
