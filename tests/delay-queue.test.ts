import { describe, expect, it } from "vitest";

import { DelayQueue } from "../src/queues/delay-queue.js";

describe("DelayQueue", () => {
  it("returns empty results when empty", () => {
    const queue = new DelayQueue<string>();

    expect(queue.size).toBe(0);
    expect(queue.peek(100)).toBeUndefined();
    expect(queue.dequeue(100)).toBeUndefined();
    expect(queue.tryDequeue(100)).toEqual({ ok: false });
  });

  it("only dequeues ready items", () => {
    const queue = new DelayQueue<string>();

    queue.enqueueAt("later", 200);
    queue.enqueueAt("now", 100);

    expect(queue.peek(99)).toBeUndefined();
    expect(queue.tryDequeue(99)).toEqual({ ok: false });
    expect(queue.peek(100)).toBe("now");
    expect(queue.dequeue(100)).toBe("now");
    expect(queue.dequeue(199)).toBeUndefined();
    expect(queue.dequeue(200)).toBe("later");
  });

  it("preserves insertion order for equal availability times", () => {
    const queue = new DelayQueue<string>();

    queue.enqueueAt("first", 100);
    queue.enqueueAt("second", 100);

    expect([queue.dequeue(100), queue.dequeue(100)]).toEqual(["first", "second"]);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new DelayQueue<string | undefined>();

    queue.enqueueAt(undefined, 100);

    expect(queue.tryDequeue(100)).toEqual({ ok: true, value: undefined });
    expect(queue.tryDequeue(100)).toEqual({ ok: false });
  });

  it("clears queued items", () => {
    const queue = new DelayQueue<number>();

    queue.enqueueAt(1, 100);
    queue.clear();

    expect(queue.size).toBe(0);
    expect(queue.dequeue(100)).toBeUndefined();
  });
});
