import { compare, hash } from "bcryptjs";
import { createHash } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { resolveUserAccess } from "./access.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1)
});

function refreshTokenExpiryDate(): Date {
  return new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/auth/register", async (request, reply) => {
    const input = registerSchema.parse(request.body);

    const existingUser = await app.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() }
    });

    if (existingUser) {
      return reply.conflict("Email already registered");
    }

    const passwordHash = await hash(input.password, 12);

    const customerRole = await app.prisma.role.findUnique({ where: { name: "customer" } });
    if (!customerRole) {
      return reply.internalServerError("Missing default customer role");
    }

    const user = await app.prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        userRoles: {
          create: {
            roleId: customerRole.id
          }
        }
      },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        }
      }
    });

    return reply.code(201).send({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  });

  app.post("/auth/login", async (request, reply) => {
    const input = loginSchema.parse(request.body);

    const user = await app.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    if (!user || !(await compare(input.password, user.passwordHash))) {
      return reply.unauthorized("Invalid credentials");
    }

    const access = resolveUserAccess(user.userRoles);

    const accessToken = await app.jwt.sign({
      sub: user.id,
      email: user.email,
      role: access.primaryRole,
      permissions: access.permissions,
      type: "access"
    });

    const refreshToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: access.primaryRole,
        permissions: access.permissions,
        type: "refresh"
      },
      app.env.JWT_REFRESH_SECRET,
      {
        expiresIn: app.env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"]
      }
    );

    await app.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: tokenHash(refreshToken),
        expiresAt: refreshTokenExpiryDate()
      }
    });

    return {
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: access.primaryRole,
          permissions: access.permissions
        }
      }
    };
  });

  app.post("/auth/refresh", async (request, reply) => {
    const input = refreshSchema.parse(request.body);

    let payload: {
      sub: string;
      email: string;
      role: string;
      permissions?: string[];
      type: string;
    };
    try {
      payload = jwt.verify(input.refreshToken, app.env.JWT_REFRESH_SECRET) as {
        sub: string;
        email: string;
        role: string;
        permissions?: string[];
        type: string;
      };
    } catch {
      return reply.unauthorized("Invalid refresh token");
    }

    const savedToken = await app.prisma.refreshToken.findFirst({
      where: {
        tokenHash: tokenHash(input.refreshToken),
        revokedAt: null,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!savedToken || payload.type !== "refresh") {
      return reply.unauthorized("Invalid refresh token");
    }

    const accessToken = await app.jwt.sign({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions || [],
      type: "access"
    });

    const newRefreshToken = jwt.sign(
      {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
        permissions: payload.permissions || [],
        type: "refresh"
      },
      app.env.JWT_REFRESH_SECRET,
      {
        expiresIn: app.env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"]
      }
    );

    await app.prisma.$transaction([
      app.prisma.refreshToken.update({
        where: { id: savedToken.id },
        data: { revokedAt: new Date() }
      }),
      app.prisma.refreshToken.create({
        data: {
          userId: payload.sub,
          tokenHash: tokenHash(newRefreshToken),
          expiresAt: refreshTokenExpiryDate()
        }
      })
    ]);

    return {
      success: true,
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    };
  });

  app.get("/auth/me", { preHandler: app.authenticate }, async (request) => {
    const currentUser = request.user as { sub: string };
    const user = await app.prisma.user.findUnique({
      where: { id: currentUser.sub },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!user) {
      return {
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found"
        }
      };
    }

    const access = resolveUserAccess(user.userRoles);

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: access.roles,
        permissions: access.permissions
      }
    };
  });
};
