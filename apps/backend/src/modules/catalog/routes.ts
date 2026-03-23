import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const listQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(["draft", "published"]).optional()
});

const variantSchema = z.object({
  sku: z.string().min(1),
  title: z.string().min(1),
  price: z.number().nonnegative()
});

const createProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
  categoryIds: z.array(z.string().uuid()).default([]),
  variants: z.array(variantSchema).min(1)
});

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  status: z.enum(["draft", "published"]).optional()
});

const createCategorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  parentId: z.string().uuid().nullable().optional()
});

const updateCategorySchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  parentId: z.string().uuid().nullable().optional()
});

export const catalogRoutes: FastifyPluginAsync = async (app) => {
  app.get("/categories", async () => {
    const categories = await app.prisma.category.findMany({
      orderBy: { name: "asc" }
    });

    return {
      success: true,
      data: categories
    };
  });

  app.get("/products", async (request) => {
    const query = listQuerySchema.parse(request.query);

    const products = await app.prisma.product.findMany({
      where: {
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
      },
      include: {
        variants: true,
        categories: {
          include: {
            category: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return {
      success: true,
      data: products
    };
  });

  app.get("/products/:slug", async (request, reply) => {
    const params = z.object({ slug: z.string() }).parse(request.params);
    const product = await app.prisma.product.findUnique({
      where: { slug: params.slug },
      include: {
        variants: true,
        categories: {
          include: {
            category: true
          }
        }
      }
    });

    if (!product) {
      return reply.notFound("Product not found");
    }

    return {
      success: true,
      data: product
    };
  });

  app.post("/admin/categories", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const input = createCategorySchema.parse(request.body);
    const category = await app.prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        parentId: input.parentId ?? null
      }
    });

    return reply.code(201).send({
      success: true,
      data: category
    });
  });

  app.get("/admin/categories", { preHandler: app.requireRole(["admin"]) }, async () => {
    const categories = await app.prisma.category.findMany({
      orderBy: { name: "asc" }
    });

    return {
      success: true,
      data: categories
    };
  });

  app.put("/admin/categories/:id", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = updateCategorySchema.parse(request.body);

    const category = await app.prisma.category.update({
      where: { id: params.id },
      data: {
        name: input.name,
        slug: input.slug,
        parentId: input.parentId
      }
    });

    return reply.send({
      success: true,
      data: category
    });
  });

  app.delete("/admin/categories/:id", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);

    const linkedProducts = await app.prisma.productCategory.count({
      where: { categoryId: params.id }
    });

    if (linkedProducts > 0) {
      return reply.conflict("Cannot delete a category assigned to products");
    }

    await app.prisma.category.delete({ where: { id: params.id } });

    return reply.send({
      success: true,
      data: {
        id: params.id
      }
    });
  });

  app.post("/admin/products", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const input = createProductSchema.parse(request.body);

    const product = await app.prisma.product.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description,
        status: input.status,
        categories: {
          create: input.categoryIds.map((categoryId) => ({
            categoryId
          }))
        },
        variants: {
          create: input.variants.map((variant) => ({
            sku: variant.sku,
            title: variant.title,
            price: variant.price
          }))
        }
      },
      include: {
        variants: true,
        categories: {
          include: {
            category: true
          }
        }
      }
    });

    return reply.code(201).send({
      success: true,
      data: product
    });
  });

  app.put("/admin/products/:id", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = updateProductSchema.parse(request.body);

    const product = await app.prisma.product.update({
      where: { id: params.id },
      data: {
        name: input.name,
        description: input.description,
        status: input.status
      },
      include: {
        variants: true,
        categories: {
          include: {
            category: true
          }
        }
      }
    });

    return reply.send({
      success: true,
      data: product
    });
  });

  app.post("/admin/products/:id/publish", { preHandler: app.requireRole(["admin"]) }, async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const product = await app.prisma.product.update({
      where: { id: params.id },
      data: {
        status: "published"
      }
    });

    return reply.send({
      success: true,
      data: product
    });
  });
};
