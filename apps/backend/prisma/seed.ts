import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const roles = ["admin", "customer"];
  const permissions = [
    "catalog.products.write",
    "catalog.products.publish",
    "catalog.categories.write",
    "orders.manage"
  ];

  for (const roleName of roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName }
    });
  }

  for (const permissionKey of permissions) {
    await prisma.permission.upsert({
      where: { key: permissionKey },
      update: {},
      create: { key: permissionKey }
    });
  }

  const adminRole = await prisma.role.findUnique({ where: { name: "admin" } });
  if (!adminRole) {
    throw new Error("Admin role missing after seed role upsert");
  }

  for (const permissionKey of permissions) {
    const permission = await prisma.permission.findUnique({ where: { key: permissionKey } });
    if (!permission) {
      throw new Error(`Permission ${permissionKey} missing after seed upsert`);
    }

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id
        }
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id
      }
    });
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
              price: 29.99,
              stockOnHand: 100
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
  } else {
    await prisma.productVariant.updateMany({
      where: {
        productId: existingProduct.id
      },
      data: {
        stockOnHand: 100,
        stockReserved: 0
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
