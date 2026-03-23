import fastifyJwt from "@fastify/jwt";
import fp from "fastify-plugin";

export const authPlugin = fp(async (app) => {
  app.register(fastifyJwt, {
    secret: app.env.JWT_ACCESS_SECRET,
    sign: {
      expiresIn: app.env.JWT_ACCESS_TTL
    }
  });

  app.decorate("authenticate", async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.unauthorized("Invalid or expired access token");
    }
  });

  app.decorate("requireRole", (roles: string[]) => {
    return async (request, reply) => {
      try {
        await request.jwtVerify();
      } catch {
        return reply.unauthorized("Invalid or expired access token");
      }

      const currentUser = request.user as { role: string };

      if (!roles.includes(currentUser.role)) {
        return reply.forbidden("Insufficient permissions");
      }
    };
  });
});
