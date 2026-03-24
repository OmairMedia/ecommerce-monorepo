import { describe, expect, it } from "vitest";
import { hasRequiredPermissions, hasRequiredRole } from "./auth.js";

describe("auth guards", () => {
  it("validates required role", () => {
    expect(hasRequiredRole("admin", ["admin"])).toBe(true);
    expect(hasRequiredRole("customer", ["admin", "manager"])).toBe(false);
  });

  it("validates required permissions", () => {
    const granted = ["catalog.products.write", "catalog.products.publish"];

    expect(hasRequiredPermissions(granted, ["catalog.products.write"])).toBe(true);
    expect(
      hasRequiredPermissions(granted, ["catalog.products.write", "catalog.products.publish"])
    ).toBe(true);
    expect(hasRequiredPermissions(granted, ["catalog.categories.write"])).toBe(false);
    expect(hasRequiredPermissions(undefined, ["catalog.products.write"])).toBe(false);
  });
});
