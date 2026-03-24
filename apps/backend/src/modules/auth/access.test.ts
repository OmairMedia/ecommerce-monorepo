import { describe, expect, it } from "vitest";
import { resolveUserAccess } from "./access.js";

describe("resolveUserAccess", () => {
  it("collects unique roles and permissions", () => {
    const result = resolveUserAccess([
      {
        role: {
          name: "admin",
          rolePermissions: [
            { permission: { key: "catalog.products.write" } },
            { permission: { key: "catalog.products.publish" } }
          ]
        }
      },
      {
        role: {
          name: "admin",
          rolePermissions: [{ permission: { key: "catalog.products.publish" } }]
        }
      },
      {
        role: {
          name: "manager",
          rolePermissions: [{ permission: { key: "catalog.categories.write" } }]
        }
      }
    ]);

    expect(result.primaryRole).toBe("admin");
    expect(result.roles).toEqual(["admin", "manager"]);
    expect(result.permissions).toEqual([
      "catalog.products.write",
      "catalog.products.publish",
      "catalog.categories.write"
    ]);
  });

  it("falls back to customer with no roles", () => {
    const result = resolveUserAccess([]);

    expect(result.primaryRole).toBe("customer");
    expect(result.roles).toEqual([]);
    expect(result.permissions).toEqual([]);
  });
});
