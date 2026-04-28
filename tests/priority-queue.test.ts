import { describe, expect, it } from "vitest";

import { PriorityQueue } from "../src/queues/priority-queue.js";

describe("PriorityQueue", () => {
  it("returns empty results when empty", () => {
    const queue = new PriorityQueue<string>();

    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("dequeues the lowest priority first by default", () => {
    const queue = new PriorityQueue<string>();

    queue.enqueue("medium", 5);
    queue.enqueue("high", 1);
    queue.enqueue("low", 10);

    expect(queue.peek()).toBe("high");
    expect([queue.dequeue(), queue.dequeue(), queue.dequeue()]).toEqual([
      "high",
      "medium",
      "low",
    ]);
  });

  it("uses a custom comparator", () => {
    const queue = new PriorityQueue<string>((a, b) => b - a);

    queue.enqueue("low", 1);
    queue.enqueue("high", 10);
    queue.enqueue("medium", 5);

    expect([queue.dequeue(), queue.dequeue(), queue.dequeue()]).toEqual([
      "high",
      "medium",
      "low",
    ]);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new PriorityQueue<string | undefined>();

    queue.enqueue(undefined, 1);

    expect(queue.tryDequeue()).toEqual({ ok: true, value: undefined });
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("clears queued items", () => {
    const queue = new PriorityQueue<number>();

    queue.enqueue(1, 1);
    queue.enqueue(2, 2);
    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
  });
});
