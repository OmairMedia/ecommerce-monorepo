import { describe, expect, it } from "vitest";
import { buildProductWhere } from "./query.js";

describe("buildProductWhere", () => {
  it("defaults to published status", () => {
    const where = buildProductWhere({});

    expect(where.status).toBe("published");
    expect(where.name).toBeUndefined();
    expect(where.categories).toBeUndefined();
  });

  it("applies full query filters", () => {
    const where = buildProductWhere({
      q: "shirt",
      category: "mens",
      status: "draft"
    });

    expect(where.status).toBe("draft");
    expect(where.name).toEqual({
      contains: "shirt",
      mode: "insensitive"
    });
    expect(where.categories).toEqual({
      some: {
        category: {
          slug: "mens"
        }
      }
    });
  });
});
