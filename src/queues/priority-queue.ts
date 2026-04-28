import { EMPTY_DEQUEUE_RESULT, type DequeueResult } from "./shared.js";

export class PriorityQueue<T> {
  private readonly items: T[] = [];
  private readonly priorities: number[] = [];
  private readonly compare: (a: number, b: number) => number;

  constructor(compare: (a: number, b: number) => number = (a, b) => a - b) {
    this.compare = compare;
  }

  get size(): number {
    return this.items.length;
  }

  enqueue(item: T, priority: number): void {
    this.items.push(item);
    this.priorities.push(priority);
    this.bubbleUp(this.items.length - 1);
  }

  dequeue(): T | undefined {
    if (this.items.length === 0) {
      return undefined;
    }

    const first = this.items[0]!;
    const lastItem = this.items.pop()!;
    const lastPriority = this.priorities.pop()!;

    if (this.items.length > 0) {
      this.items[0] = lastItem;
      this.priorities[0] = lastPriority;
      this.bubbleDown(0);
    }

    return first;
  }

  tryDequeue(): DequeueResult<T> {
    if (this.items.length === 0) {
      return EMPTY_DEQUEUE_RESULT;
    }

    const first = this.items[0]!;
    const lastItem = this.items.pop()!;
    const lastPriority = this.priorities.pop()!;

    if (this.items.length > 0) {
      this.items[0] = lastItem;
      this.priorities[0] = lastPriority;
      this.bubbleDown(0);
    }

    return { ok: true, value: first };
  }

  peek(): T | undefined {
    return this.items[0];
  }

  clear(): void {
    this.items.length = 0;
    this.priorities.length = 0;
  }

  private bubbleUp(index: number): void {
    const item = this.items[index]!;
    const priority = this.priorities[index]!;
    let currentIndex = index;

    while (currentIndex > 0) {
      const parentIndex = (currentIndex - 1) >> 1;

      if (this.compare(this.priorities[parentIndex]!, priority) <= 0) {
        break;
      }

      this.items[currentIndex] = this.items[parentIndex]!;
      this.priorities[currentIndex] = this.priorities[parentIndex]!;
      currentIndex = parentIndex;
    }

    this.items[currentIndex] = item;
    this.priorities[currentIndex] = priority;
  }

  private bubbleDown(index: number): void {
    const item = this.items[index]!;
    const priority = this.priorities[index]!;
    const halfLength = this.items.length >> 1;
    let currentIndex = index;

    while (currentIndex < halfLength) {
      let childIndex = currentIndex * 2 + 1;
      let childPriority = this.priorities[childIndex]!;
      const rightIndex = childIndex + 1;

      if (
        rightIndex < this.items.length &&
        this.compare(this.priorities[rightIndex]!, childPriority) < 0
      ) {
        childIndex = rightIndex;
        childPriority = this.priorities[rightIndex]!;
      }

      if (this.compare(priority, childPriority) <= 0) {
        break;
      }

      this.items[currentIndex] = this.items[childIndex]!;
      this.priorities[currentIndex] = childPriority;
      currentIndex = childIndex;
    }

    this.items[currentIndex] = item;
    this.priorities[currentIndex] = priority;
  }
}
