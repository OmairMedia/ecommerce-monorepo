import fastifyJwt from "@fastify/jwt";
import fp from "fastify-plugin";

export function hasRequiredRole(userRole: string, roles: string[]): boolean {
  return roles.includes(userRole);
}

export function hasRequiredPermissions(
  userPermissions: string[] | undefined,
  requiredPermissions: string[]
): boolean {
  const granted = new Set(userPermissions || []);
  return requiredPermissions.every((permission) => granted.has(permission));
}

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

      if (!hasRequiredRole(currentUser.role, roles)) {
        return reply.forbidden("Insufficient permissions");
      }
    };
  });

  app.decorate("requirePermission", (permissions: string[]) => {
    return async (request, reply) => {
      try {
        await request.jwtVerify();
      } catch {
        return reply.unauthorized("Invalid or expired access token");
      }

      const currentUser = request.user as { permissions?: string[] };

      if ((request.user as { role?: string }).role === "admin") {
        return;
      }

      if (!hasRequiredPermissions(currentUser.permissions, permissions)) {
        return reply.forbidden("Insufficient permissions");
      }
    };
  });
});
