import { describe, expect, it } from "vitest";
import { exactILike } from "@/lib/ilike";

describe("exactILike", () => {
  it.each([
    ["Ada", "Ada"],
    ["%", "\\%"],
    ["a_b", "a\\_b"],
    ["50%\\", "50\\%\\\\"],
  ])("escapes %j as %j", (typed, pattern) =>
    expect(exactILike(typed)).toBe(pattern),
  );
});
