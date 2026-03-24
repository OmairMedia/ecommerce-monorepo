import type { Prisma } from "@prisma/client";

export type ProductListQuery = {
  q?: string;
  category?: string;
  status?: "draft" | "published";
};

export function buildProductWhere(query: ProductListQuery): Prisma.ProductWhereInput {
  return {
    name: query.q
      ? {
          contains: query.q,
          mode: "insensitive"
        }
      : undefined,
    status: query.status ?? "published",
    categories: query.category
      ? {
          some: {
            category: {
              slug: query.category
            }
          }
        }
      : undefined
  };
}
