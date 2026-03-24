import { describe, expect, it } from "vitest";
import { buildOrderItems, generateOrderNumber } from "./service.js";

describe("orders service", () => {
  it("generates stable order prefix format", () => {
    const orderNumber = generateOrderNumber(new Date("2026-03-24T10:00:00.000Z"));

    expect(orderNumber.startsWith("ORD-20260324-")).toBe(true);
    expect(orderNumber.length).toBeGreaterThan(16);
  });

  it("builds order item snapshots with line totals", () => {
    const items = buildOrderItems([
      {
        variantId: "v1",
        quantity: 2,
        unitPrice: 15,
        productName: "Starter Product",
        sku: "STARTER-001"
      }
    ]);

    expect(items).toEqual([
      {
        variantId: "v1",
        productName: "Starter Product",
        sku: "STARTER-001",
        quantity: 2,
        unitPrice: 15,
        lineTotal: 30
      }
    ]);
  });
});
