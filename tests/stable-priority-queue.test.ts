import { describe, expect, it } from "vitest";

import { StablePriorityQueue } from "../src/queues/stable-priority-queue.js";
import { StablePriorityQueue as RootStablePriorityQueue } from "../src/index.js";

describe("StablePriorityQueue", () => {
  it("is exported from the root entry point", () => {
    expect(RootStablePriorityQueue).toBe(StablePriorityQueue);
  });

  it("returns empty results when empty", () => {
    const queue = new StablePriorityQueue<string>();

    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("preserves insertion order when priorities tie", () => {
    const queue = new StablePriorityQueue<string>();

    queue.enqueue("first-medium", 5);
    queue.enqueue("first-high", 1);
    queue.enqueue("second-high", 1);
    queue.enqueue("second-medium", 5);

    expect([
      queue.dequeue(),
      queue.dequeue(),
      queue.dequeue(),
      queue.dequeue(),
    ]).toEqual(["first-high", "second-high", "first-medium", "second-medium"]);
  });

  it("uses a custom comparator", () => {
    const queue = new StablePriorityQueue<string>((a, b) => b - a);

    queue.enqueue("first-low", 1);
    queue.enqueue("first-high", 10);
    queue.enqueue("second-high", 10);

    expect([queue.dequeue(), queue.dequeue(), queue.dequeue()]).toEqual([
      "first-high",
      "second-high",
      "first-low",
    ]);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new StablePriorityQueue<string | undefined>();

    queue.enqueue(undefined, 1);

    expect(queue.tryDequeue()).toEqual({ ok: true, value: undefined });
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("clears queued items", () => {
    const queue = new StablePriorityQueue<number>();

    queue.enqueue(1, 1);
    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
  });
});
