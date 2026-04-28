import { EMPTY_DEQUEUE_RESULT, normalizeCapacity, type DequeueResult } from "./shared.js";

export class Deque<T> {
  private items: Array<T | undefined>;
  private capacityMask: number;
  private head = 0;
  private tail = 0;
  private count = 0;

  constructor(capacity: number = 16) {
    const normalizedCapacity = normalizeCapacity(capacity);

    this.items = new Array<T | undefined>(normalizedCapacity);
    this.capacityMask = normalizedCapacity - 1;
  }

  get size(): number {
    return this.count;
  }

  pushBack(item: T): void {
    if (this.count === this.items.length) {
      this.grow();
    }

    this.items[this.tail] = item;
    this.tail = (this.tail + 1) & this.capacityMask;
    this.count += 1;
  }

  pushFront(item: T): void {
    if (this.count === this.items.length) {
      this.grow();
    }

    this.head = (this.head - 1) & this.capacityMask;
    this.items[this.head] = item;
    this.count += 1;
  }

  popFront(): T | undefined {
    if (this.count === 0) {
      return undefined;
    }

    const item = this.items[this.head] as T;
    this.items[this.head] = undefined;
    this.head = (this.head + 1) & this.capacityMask;
    this.count -= 1;

    return item;
  }

  tryPopFront(): DequeueResult<T> {
    if (this.count === 0) {
      return EMPTY_DEQUEUE_RESULT;
    }

    const item = this.items[this.head] as T;
    this.items[this.head] = undefined;
    this.head = (this.head + 1) & this.capacityMask;
    this.count -= 1;

    return { ok: true, value: item };
  }

  dequeue(): T | undefined {
    return this.popFront();
  }

  tryDequeue(): DequeueResult<T> {
    return this.tryPopFront();
  }

  popBack(): T | undefined {
    if (this.count === 0) {
      return undefined;
    }

    this.tail = (this.tail - 1) & this.capacityMask;

    const item = this.items[this.tail] as T;
    this.items[this.tail] = undefined;
    this.count -= 1;

    return item;
  }

  tryPopBack(): DequeueResult<T> {
    if (this.count === 0) {
      return EMPTY_DEQUEUE_RESULT;
    }

    this.tail = (this.tail - 1) & this.capacityMask;

    const item = this.items[this.tail] as T;
    this.items[this.tail] = undefined;
    this.count -= 1;

    return { ok: true, value: item };
  }

  peekFront(): T | undefined {
    return this.count === 0 ? undefined : this.items[this.head];
  }

  peekBack(): T | undefined {
    return this.count === 0 ? undefined : this.items[(this.tail - 1) & this.capacityMask];
  }

  clear(): void {
    this.items.fill(undefined);
    this.head = 0;
    this.tail = 0;
    this.count = 0;
  }

  private grow(): void {
    const nextItems = new Array<T | undefined>(this.items.length * 2);

    for (let i = 0; i < this.count; i += 1) {
      nextItems[i] = this.items[(this.head + i) & this.capacityMask];
    }

    this.items = nextItems;
    this.capacityMask = nextItems.length - 1;
    this.head = 0;
    this.tail = this.count;
  }
}
