import { describe, expect, it } from "vitest";

import { BoundedQueue } from "../src/queues/bounded-queue.js";

describe("BoundedQueue", () => {
  it("returns empty results when empty", () => {
    const queue = new BoundedQueue<string>(2);

    expect(queue.size).toBe(0);
    expect(queue.isFull).toBe(false);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("throws when full by default", () => {
    const queue = new BoundedQueue<string>(1);

    expect(queue.enqueue("first")).toBe(true);
    expect(queue.isFull).toBe(true);
    expect(() => queue.enqueue("second")).toThrow(RangeError);
  });

  it("drops the oldest item when configured", () => {
    const queue = new BoundedQueue<string>(2, "drop-oldest");

    queue.enqueue("first");
    queue.enqueue("second");
    expect(queue.enqueue("third")).toBe(true);

    expect([queue.dequeue(), queue.dequeue()]).toEqual(["second", "third"]);
  });

  it("drops the newest item when configured", () => {
    const queue = new BoundedQueue<string>(2, "drop-newest");

    queue.enqueue("first");
    queue.enqueue("second");
    expect(queue.enqueue("third")).toBe(false);

    expect([queue.dequeue(), queue.dequeue()]).toEqual(["first", "second"]);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new BoundedQueue<string | undefined>(1);

    queue.enqueue(undefined);

    expect(queue.tryDequeue()).toEqual({ ok: true, value: undefined });
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("clears queued items", () => {
    const queue = new BoundedQueue<number>(2);

    queue.enqueue(1);
    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.isFull).toBe(false);
  });

  it("rejects invalid capacities", () => {
    expect(() => new BoundedQueue(0)).toThrow(RangeError);
    expect(() => new BoundedQueue(1.5)).toThrow(RangeError);
  });
});
