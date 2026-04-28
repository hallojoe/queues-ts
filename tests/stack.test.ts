import { describe, expect, it } from "vitest";

import { Stack } from "../src/data-structures/stack.js";
import { Stack as RootStack } from "../src/index.js";

describe("Stack", () => {
  it("is exported from the root entry point", () => {
    expect(RootStack).toBe(Stack);
  });

  it("returns empty results when empty", () => {
    const stack = new Stack<string>();

    expect(stack.size).toBe(0);
    expect(stack.peek()).toBeUndefined();
    expect(stack.pop()).toBeUndefined();
    expect(stack.tryPop()).toEqual({ ok: false });
  });

  it("pops items in last-in, first-out order", () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.push(2);

    expect(stack.size).toBe(2);
    expect(stack.peek()).toBe(2);
    expect([stack.pop(), stack.pop()]).toEqual([2, 1]);
  });

  it("distinguishes queued undefined values with tryPop", () => {
    const stack = new Stack<string | undefined>();

    stack.push(undefined);

    expect(stack.tryPop()).toEqual({ ok: true, value: undefined });
    expect(stack.tryPop()).toEqual({ ok: false });
  });

  it("clears items", () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.clear();

    expect(stack.size).toBe(0);
    expect(stack.pop()).toBeUndefined();
  });
});
