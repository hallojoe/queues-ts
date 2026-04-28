import { describe, expect, it } from "vitest";

import { WorkQueue } from "../src/queues/work-queue.js";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (error: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

describe("WorkQueue", () => {
  it("runs work with the configured concurrency", async () => {
    const blockers = [deferred<void>(), deferred<void>(), deferred<void>()];
    const started: number[] = [];
    const queue = new WorkQueue<number>({
      concurrency: 2,
      worker: (item) => {
        started.push(item);
        return blockers[item - 1]!.promise;
      },
    });

    const first = queue.enqueue(1);
    const second = queue.enqueue(2);
    const third = queue.enqueue(3);

    expect(started).toEqual([1, 2]);
    expect(queue.active).toBe(2);
    expect(queue.pending).toBe(1);

    blockers[0]!.resolve();
    await first;
    expect(started).toEqual([1, 2, 3]);

    blockers[1]!.resolve();
    blockers[2]!.resolve();
    await Promise.all([second, third, queue.onIdle()]);

    expect(queue.active).toBe(0);
    expect(queue.pending).toBe(0);
  });

  it("rejects enqueue promises when work fails", async () => {
    const error = new Error("failed");
    const queue = new WorkQueue<string>({
      concurrency: 1,
      worker: () => {
        throw error;
      },
    });

    await expect(queue.enqueue("item")).rejects.toBe(error);
    await queue.onIdle();
  });

  it("rejects queued work when cleared", async () => {
    const blocker = deferred<void>();
    const queue = new WorkQueue<number>({
      concurrency: 1,
      worker: () => blocker.promise,
    });

    const active = queue.enqueue(1);
    const queued = queue.enqueue(2);
    queue.clear();

    await expect(queued).rejects.toThrow("WorkQueue item cleared.");
    blocker.resolve();
    await active;
    await queue.onIdle();
  });

  it("resolves onIdle immediately when idle", async () => {
    const queue = new WorkQueue<number>({
      concurrency: 1,
      worker: () => undefined,
    });

    await expect(queue.onIdle()).resolves.toBeUndefined();
  });

  it("rejects invalid concurrency", () => {
    expect(() => new WorkQueue({ concurrency: 0, worker: () => undefined })).toThrow(RangeError);
    expect(() => new WorkQueue({ concurrency: 1.5, worker: () => undefined })).toThrow(RangeError);
  });
});
