import { describe, expect, it } from "vitest";

import { MultiQueue } from "../src/queues/multi-queue.js";

describe("MultiQueue", () => {
  it("keeps independent FIFO queues per key", () => {
    const queue = new MultiQueue<string, number>();

    queue.enqueue("a", 1);
    queue.enqueue("b", 10);
    queue.enqueue("a", 2);

    expect(queue.size).toBe(3);
    expect(queue.keyCount).toBe(2);
    expect(queue.peek("a")).toBe(1);
    expect(queue.dequeue("a")).toBe(1);
    expect(queue.dequeue("b")).toBe(10);
    expect(queue.dequeue("a")).toBe(2);
    expect(queue.size).toBe(0);
    expect(queue.keyCount).toBe(0);
  });

  it("returns empty results for missing keys", () => {
    const queue = new MultiQueue<string, number>();

    expect(queue.dequeue("missing")).toBeUndefined();
    expect(queue.tryDequeue("missing")).toEqual({ ok: false });
    expect(queue.peek("missing")).toBeUndefined();
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new MultiQueue<string, number | undefined>();

    queue.enqueue("a", undefined);

    expect(queue.tryDequeue("a")).toEqual({ ok: true, value: undefined });
    expect(queue.size).toBe(0);
    expect(queue.keyCount).toBe(0);
  });

  it("clears one key or all keys", () => {
    const queue = new MultiQueue<string, number>();

    queue.enqueue("a", 1);
    queue.enqueue("a", 2);
    queue.enqueue("b", 3);
    queue.clear("a");

    expect(queue.size).toBe(1);
    expect(Array.from(queue.keys())).toEqual(["b"]);

    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.keyCount).toBe(0);
  });
});
