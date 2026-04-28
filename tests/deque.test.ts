import { describe, expect, it } from "vitest";

import { Deque } from "../src/queues/deque.js";

describe("Deque", () => {
  it("returns empty results when empty", () => {
    const deque = new Deque<string>();

    expect(deque.size).toBe(0);
    expect(deque.peekFront()).toBeUndefined();
    expect(deque.peekBack()).toBeUndefined();
    expect(deque.popFront()).toBeUndefined();
    expect(deque.popBack()).toBeUndefined();
    expect(deque.tryPopFront()).toEqual({ ok: false });
    expect(deque.tryPopBack()).toEqual({ ok: false });
  });

  it("distinguishes queued undefined values with try methods", () => {
    const deque = new Deque<string | undefined>();

    deque.pushFront(undefined);
    expect(deque.tryPopBack()).toEqual({ ok: true, value: undefined });

    deque.pushBack(undefined);
    expect(deque.popFront()).toBeUndefined();
    expect(deque.tryPopFront()).toEqual({ ok: false });
  });

  it("supports front and back ordering across growth and wraparound", () => {
    const deque = new Deque<number>(2);

    deque.pushBack(1);
    deque.pushBack(2);
    expect(deque.popFront()).toBe(1);
    deque.pushBack(3);
    deque.pushFront(0);

    expect(deque.size).toBe(3);
    expect(deque.peekFront()).toBe(0);
    expect(deque.peekBack()).toBe(3);
    expect([deque.popFront(), deque.popBack(), deque.popFront()]).toEqual([0, 3, 2]);
  });

  it("aliases dequeue to popFront", () => {
    const deque = new Deque<number>();

    deque.pushBack(1);

    expect(deque.dequeue()).toBe(1);
    expect(deque.tryDequeue()).toEqual({ ok: false });
  });

  it("clears queued items", () => {
    const deque = new Deque<number>();

    deque.pushBack(1);
    deque.pushFront(0);
    deque.clear();

    expect(deque.size).toBe(0);
    expect(deque.popFront()).toBeUndefined();
  });
});
