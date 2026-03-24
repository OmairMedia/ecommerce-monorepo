import { config as loadEnv } from "dotenv";
import fp from "fastify-plugin";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_TTL: z.string().default("15m"),
  JWT_REFRESH_TTL: z.string().default("30d"),
  CORS_ORIGINS: z.string().default("http://localhost:3000,http://localhost:3001"),
  PAYMENT_PROVIDER: z.enum(["placeholder", "stripe"]).default("placeholder"),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  OWNER_NOTIFICATION_EMAIL: z.string().email().default("owner@local.test"),
  SMTP_URL: z.string().optional(),
  SMTP_FROM_EMAIL: z.string().email().default("noreply@local.test")
});

export type AppEnv = z.infer<typeof envSchema>;

declare module "fastify" {
  interface FastifyInstance {
    env: AppEnv;
  }
}

export const envPlugin = fp(async (app) => {
  loadEnv();
  const env = envSchema.parse(process.env);
  app.decorate("env", env);
});
