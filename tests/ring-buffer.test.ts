import { describe, expect, it } from "vitest";

import { RingBuffer } from "../src/queues/ring-buffer.js";

describe("RingBuffer", () => {
  it("stores values in oldest-to-newest order", () => {
    const buffer = new RingBuffer<number>(3);

    buffer.push(1);
    buffer.push(2);

    expect(buffer.capacity).toBe(3);
    expect(buffer.size).toBe(2);
    expect(buffer.isFull).toBe(false);
    expect(buffer.toArray()).toEqual([1, 2]);
  });

  it("overwrites the oldest value when full", () => {
    const buffer = new RingBuffer<number>(3);

    buffer.push(1);
    buffer.push(2);
    buffer.push(3);
    buffer.push(4);
    buffer.push(5);

    expect(buffer.size).toBe(3);
    expect(buffer.isFull).toBe(true);
    expect(buffer.toArray()).toEqual([3, 4, 5]);
  });

  it("stores undefined values", () => {
    const buffer = new RingBuffer<string | undefined>(2);

    buffer.push(undefined);

    expect(buffer.toArray()).toEqual([undefined]);
  });

  it("clears stored values", () => {
    const buffer = new RingBuffer<number>(2);

    buffer.push(1);
    buffer.clear();

    expect(buffer.size).toBe(0);
    expect(buffer.isFull).toBe(false);
    expect(buffer.toArray()).toEqual([]);
  });

  it("rejects invalid capacities", () => {
    expect(() => new RingBuffer(0)).toThrow(RangeError);
    expect(() => new RingBuffer(1.5)).toThrow(RangeError);
  });
});
