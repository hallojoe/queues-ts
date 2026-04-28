import { describe, expect, it } from "vitest";

import { AsyncQueue } from "../src/queues/async-queue.js";

describe("AsyncQueue", () => {
  it("returns queued items immediately", async () => {
    const queue = new AsyncQueue<string>();

    queue.enqueue("item");

    await expect(queue.dequeue()).resolves.toBe("item");
    expect(queue.size).toBe(0);
  });

  it("resolves pending consumers when items arrive", async () => {
    const queue = new AsyncQueue<string>();
    const pending = queue.dequeue();

    expect(queue.pending).toBe(1);
    expect(queue.size).toBe(0);

    queue.enqueue("item");

    await expect(pending).resolves.toBe("item");
    expect(queue.pending).toBe(0);
    expect(queue.size).toBe(0);
  });

  it("distinguishes queued undefined values with tryDequeue", () => {
    const queue = new AsyncQueue<string | undefined>();

    queue.enqueue(undefined);

    expect(queue.tryDequeue()).toEqual({ ok: true, value: undefined });
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });

  it("clears queued items without cancelling pending consumers", async () => {
    const queue = new AsyncQueue<string>();

    queue.enqueue("queued");
    const pending = queue.dequeue();
    queue.clear();

    await expect(pending).resolves.toBe("queued");
    expect(queue.tryDequeue()).toEqual({ ok: false });
  });
});
