import { describe, expect, it } from "vitest";

import { Queue } from "../src/queues/queue.js";
import { Queue as RootQueue } from "../src/index.js";

describe("Queue", () => {
  it("is exported from the root entry point", () => {
    expect(RootQueue).toBe(Queue);
  });

  it("returns empty results when empty", () => {
    const queue = new Queue<string>();

    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new Queue<string | undefined>();

    queue.enqueue(undefined);

    expect(queue.dequeue()).toBeUndefined();
    expect(queue.tryDequeue()).toEqual({ ok: false });

    queue.enqueue(undefined);

    expect(queue.tryDequeue()).toEqual({ ok: true, value: undefined });
  });

  it("dequeues items in first-in, first-out order across growth and wraparound", () => {
    const queue = new Queue<number>(2);

    queue.enqueue(1);
    queue.enqueue(2);
    expect(queue.dequeue()).toBe(1);
    queue.enqueue(3);
    queue.enqueue(4);

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe(2);
    expect([queue.dequeue(), queue.dequeue(), queue.dequeue()]).toEqual([2, 3, 4]);
    expect(queue.dequeue()).toBeUndefined();
  });

  it("clears queued items", () => {
    const queue = new Queue<number>();

    queue.enqueue(1);
    queue.enqueue(2);
    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
  });

  it("rejects invalid capacities", () => {
    expect(() => new Queue(0)).toThrow(RangeError);
    expect(() => new Queue(1.5)).toThrow(RangeError);
  });
});
