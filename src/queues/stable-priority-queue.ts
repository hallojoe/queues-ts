import { EMPTY_DEQUEUE_RESULT, type DequeueResult } from "./shared.js";

type StablePriorityQueueNode<T> = {
  item: T;
  priority: number;
  sequence: number;
};

export class StablePriorityQueue<T> {
  private readonly items: Array<StablePriorityQueueNode<T>> = [];
  private readonly compare: (a: number, b: number) => number;
  private nextSequence = 0;

  constructor(compare: (a: number, b: number) => number = (a, b) => a - b) {
    this.compare = compare;
  }

  get size(): number {
    return this.items.length;
  }

  enqueue(item: T, priority: number): void {
    this.items.push({ item, priority, sequence: this.nextSequence });
    this.nextSequence += 1;
    this.bubbleUp(this.items.length - 1);
  }

  dequeue(): T | undefined {
    const node = this.dequeueNode();

    return node?.item;
  }

  tryDequeue(): DequeueResult<T> {
    const node = this.dequeueNode();

    return node ? { ok: true, value: node.item } : EMPTY_DEQUEUE_RESULT;
  }

  peek(): T | undefined {
    return this.items[0]?.item;
  }

  clear(): void {
    this.items.length = 0;
  }

  private dequeueNode(): StablePriorityQueueNode<T> | undefined {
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

  private compareNodes(a: StablePriorityQueueNode<T>, b: StablePriorityQueueNode<T>): number {
    const priorityComparison = this.compare(a.priority, b.priority);

    return priorityComparison === 0 ? a.sequence - b.sequence : priorityComparison;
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
