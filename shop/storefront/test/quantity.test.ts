import { describe, expect, it } from "vitest";
import { clampQuantity } from "../src/lib/quantity";

describe("clampQuantity", () => {
  it("keeps a typed quantity inside 1 and the stock", () => {
    expect(clampQuantity("3", 1, 5)).toBe(3);
    expect(clampQuantity("9", 1, 5)).toBe(5);
    expect(clampQuantity("0", 4, 5)).toBe(1);
  });

  it("falls back to the current quantity when the field is empty or broken", () => {
    expect(clampQuantity("", 2, 5)).toBe(2);
    expect(clampQuantity("abc", 2, 5)).toBe(2);
  });

  it("has no upper bound when the product has no cap", () => {
    expect(clampQuantity("999", 1, null)).toBe(999);
  });
});
