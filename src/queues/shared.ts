export type DequeueResult<T> = { ok: true; value: T } | { ok: false };

export const EMPTY_DEQUEUE_RESULT: DequeueResult<never> = { ok: false };

export function normalizeCapacity(capacity: number): number {
  if (!Number.isInteger(capacity) || capacity < 1) {
    throw new RangeError("Capacity must be a positive integer.");
  }

  let normalizedCapacity = 1;

  while (normalizedCapacity < capacity) {
    normalizedCapacity <<= 1;
  }

  return Math.max(2, normalizedCapacity);
}
