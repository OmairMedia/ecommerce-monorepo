import { describe, expect, it } from "vitest";
import { calculateCartTotals, mergeQuantity, normalizeQuantity } from "./service.js";

describe("cart service", () => {
  it("calculates subtotal and grand total", () => {
    const totals = calculateCartTotals([
      { quantity: 2, unitPrice: 10 },
      { quantity: 1, unitPrice: 5.5 }
    ]);

    expect(totals.subtotal).toBe(25.5);
    expect(totals.grandTotal).toBe(25.5);
  });

  it("merges quantities for same cart item", () => {
    expect(mergeQuantity(2, 3)).toBe(5);
  });

  it("normalizes quantity to positive integer", () => {
    expect(normalizeQuantity(0)).toBe(1);
    expect(normalizeQuantity(2.9)).toBe(2);
  });
});
