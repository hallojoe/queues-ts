import { describe, expect, it } from "vitest";

import { Rotation } from "../src/queues/rotation.js";

describe("Rotation", () => {
  it("returns empty results when empty", () => {
    const rotation = new Rotation<string>();

    expect(rotation.size).toBe(0);
    expect(rotation.peek()).toBeUndefined();
    expect(rotation.dequeue()).toBeUndefined();
    expect(rotation.tryDequeue()).toEqual({ ok: false });
  });

  it("cycles through items without removing them", () => {
    const rotation = new Rotation<string>();

    rotation.enqueue("a");
    rotation.enqueue("b");

    expect(rotation.size).toBe(2);
    expect(rotation.peek()).toBe("a");
    expect([rotation.dequeue(), rotation.dequeue(), rotation.dequeue()]).toEqual([
      "a",
      "b",
      "a",
    ]);
    expect(rotation.size).toBe(2);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const rotation = new Rotation<string | undefined>();

    rotation.enqueue(undefined);

    expect(rotation.tryDequeue()).toEqual({ ok: true, value: undefined });
  });

  it("clears items and resets the index", () => {
    const rotation = new Rotation<string>();

    rotation.enqueue("a");
    rotation.enqueue("b");
    expect(rotation.dequeue()).toBe("a");
    rotation.clear();
    rotation.enqueue("c");

    expect(rotation.size).toBe(1);
    expect(rotation.dequeue()).toBe("c");
  });
});
