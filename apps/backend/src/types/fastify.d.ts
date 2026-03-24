import "fastify";
import type { FastifyReply, FastifyRequest } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireRole: (roles: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requirePermission: (
      permissions: string[]
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyJWT {
    payload: {
      sub: string;
      email: string;
      role: string;
      permissions: string[];
      type: "access" | "refresh";
    };
    user: {
      sub: string;
      email: string;
      role: string;
      permissions: string[];
      type: "access" | "refresh";
    };
  }

  interface FastifyRequest {
    rawBody?: Buffer;
  }
}
