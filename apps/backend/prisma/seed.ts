import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const roles = ["admin", "customer"];

  for (const roleName of roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName }
    });
  }

  const adminRole = await prisma.role.findUnique({ where: { name: "admin" } });
  if (!adminRole) {
    throw new Error("Admin role missing after seed role upsert");
  }

  const adminEmail = "admin@local.test";
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: await hash("password123", 12),
      firstName: "Default",
      lastName: "Admin"
    }
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id
      }
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id
    }
  });

  const defaultCategory = await prisma.category.upsert({
    where: { slug: "all-products" },
    update: {},
    create: {
      name: "All Products",
      slug: "all-products"
    }
  });

  const existingProduct = await prisma.product.findUnique({
    where: { slug: "starter-product" }
  });

  if (!existingProduct) {
    await prisma.product.create({
      data: {
        name: "Starter Product",
        slug: "starter-product",
        description: "Seed product for the catalog module.",
        status: "published",
        variants: {
          create: [
            {
              sku: "STARTER-001",
              title: "Default Variant",
              price: 29.99
            }
          ]
        },
        categories: {
          create: [
            {
              categoryId: defaultCategory.id
            }
          ]
        }
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
