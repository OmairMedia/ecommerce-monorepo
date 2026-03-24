import cors from "@fastify/cors";
import rawBody from "fastify-raw-body";
import sensible from "@fastify/sensible";
import Fastify from "fastify";
import { authRoutes } from "./modules/auth/routes.js";
import { catalogRoutes } from "./modules/catalog/routes.js";
import { cartRoutes } from "./modules/cart/routes.js";
import { checkoutRoutes } from "./modules/checkout/routes.js";
import { healthRoutes } from "./modules/health/routes.js";
import { orderRoutes } from "./modules/orders/routes.js";
import { paymentRoutes } from "./modules/payments/routes.js";
import { authPlugin } from "./plugins/auth.js";
import { envPlugin } from "./plugins/env.js";
import { prismaPlugin } from "./plugins/prisma.js";

export async function createApp() {
  const app = Fastify({ logger: true });

  await app.register(envPlugin);
  await app.register(sensible);
  await app.register(cors, {
    origin: app.env.CORS_ORIGINS.split(",").map((value) => value.trim())
  });
  await app.register(rawBody, {
    field: "rawBody",
    global: false,
    encoding: false,
    runFirst: true
  });

  await app.register(prismaPlugin);
  await app.register(authPlugin);

  await app.register(healthRoutes, { prefix: "/api/v1" });
  await app.register(authRoutes, { prefix: "/api/v1" });
  await app.register(catalogRoutes, { prefix: "/api/v1" });
  await app.register(cartRoutes, { prefix: "/api/v1" });
  await app.register(checkoutRoutes, { prefix: "/api/v1" });
  await app.register(paymentRoutes, { prefix: "/api/v1" });
  await app.register(orderRoutes, { prefix: "/api/v1" });

  return app;
}
