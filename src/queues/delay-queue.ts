import { EMPTY_DEQUEUE_RESULT, type DequeueResult } from "./shared.js";

type DelayQueueNode<T> = {
  item: T;
  availableAt: number;
  sequence: number;
};

export class DelayQueue<T> {
  private readonly items: Array<DelayQueueNode<T>> = [];
  private nextSequence = 0;

  get size(): number {
    return this.items.length;
  }

  enqueue(item: T, delayMs: number): void {
    this.enqueueAt(item, Date.now() + delayMs);
  }

  enqueueAt(item: T, availableAt: number): void {
    this.items.push({ item, availableAt, sequence: this.nextSequence });
    this.nextSequence += 1;
    this.bubbleUp(this.items.length - 1);
  }

  dequeue(now: number = Date.now()): T | undefined {
    if (!this.isReady(now)) {
      return undefined;
    }

    return this.dequeueNode()?.item;
  }

  tryDequeue(now: number = Date.now()): DequeueResult<T> {
    if (!this.isReady(now)) {
      return EMPTY_DEQUEUE_RESULT;
    }

    const node = this.dequeueNode();

    return node ? { ok: true, value: node.item } : EMPTY_DEQUEUE_RESULT;
  }

  peek(now: number = Date.now()): T | undefined {
    return this.isReady(now) ? this.items[0]?.item : undefined;
  }

  clear(): void {
    this.items.length = 0;
  }

  private isReady(now: number): boolean {
    return this.items.length > 0 && this.items[0]!.availableAt <= now;
  }

  private dequeueNode(): DelayQueueNode<T> | undefined {
    if (this.items.length === 0) {
      return undefined;
    }

    const first = this.items[0]!;
    const last = this.items.pop()!;

    if (this.items.length > 0) {
      this.items[0] = last;
      this.bubbleDown(0);
    }

    return first;
  }

  private compareNodes(a: DelayQueueNode<T>, b: DelayQueueNode<T>): number {
    const timeComparison = a.availableAt - b.availableAt;

    return timeComparison === 0 ? a.sequence - b.sequence : timeComparison;
  }

  private bubbleUp(index: number): void {
    const item = this.items[index]!;
    let currentIndex = index;

    while (currentIndex > 0) {
      const parentIndex = (currentIndex - 1) >> 1;

      if (this.compareNodes(this.items[parentIndex]!, item) <= 0) {
        break;
      }

      this.items[currentIndex] = this.items[parentIndex]!;
      currentIndex = parentIndex;
    }

    this.items[currentIndex] = item;
  }

  private bubbleDown(index: number): void {
    const item = this.items[index]!;
    const halfLength = this.items.length >> 1;
    let currentIndex = index;

    while (currentIndex < halfLength) {
      let childIndex = currentIndex * 2 + 1;
      let child = this.items[childIndex]!;
      const rightIndex = childIndex + 1;

      if (rightIndex < this.items.length && this.compareNodes(this.items[rightIndex]!, child) < 0) {
        childIndex = rightIndex;
        child = this.items[rightIndex]!;
      }

      if (this.compareNodes(item, child) <= 0) {
        break;
      }

      this.items[currentIndex] = child;
      currentIndex = childIndex;
    }

    this.items[currentIndex] = item;
  }
}
