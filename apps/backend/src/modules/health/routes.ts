import type { FastifyPluginAsync } from "fastify";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get("/health", async () => ({
    success: true,
    data: {
      service: "backend",
      status: "ok"
    }
  }));
};
