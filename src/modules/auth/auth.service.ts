import { randomUUID } from "crypto";
import { type Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma";
import { HttpError } from "../../common/errors/http-error";
import { comparePassword, compareToken, hashPassword, hashToken } from "../../common/utils/password";
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiresAt,
  verifyRefreshToken
} from "../../common/utils/tokens";
import type { LoginInput, RefreshInput, RegisterInput } from "./auth.schemas";

const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.UserSelect;

const createRefreshToken = async (userId: string) => {
  const tokenId = randomUUID();
  const refreshToken = generateRefreshToken(userId, tokenId);
  const tokenHash = await hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      id: tokenId,
      userId,
      tokenHash,
      expiresAt: getRefreshTokenExpiresAt()
    }
  });

  return refreshToken;
};

const createAuthResponse = async (user: {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}) => {
  const accessToken = generateAccessToken(user.id);
  const refreshToken = await createRefreshToken(user.id);

  return {
    user,
    accessToken,
    refreshToken
  };
};

export const authService = {
  register: async (data: RegisterInput) => {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true }
    });

    if (existingUser) {
      throw new HttpError(409, "Email is already registered");
    }

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash
      },
      select: userSelect
    });

    return createAuthResponse(user);
  },

  login: async (data: LoginInput) => {
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    const isPasswordValid = await comparePassword(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new HttpError(401, "Invalid email or password");
    }

    return createAuthResponse({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  },

  refresh: async (data: RefreshInput) => {
    const payload = verifyRefreshToken(data.refreshToken);
    const storedToken = await prisma.refreshToken.findFirst({
      where: {
        id: payload.tokenId,
        userId: payload.userId,
        revokedAt: null
      },
      include: {
        user: {
          select: userSelect
        }
      }
    });

    if (!storedToken || storedToken.expiresAt <= new Date()) {
      throw new HttpError(401, "Invalid or expired refresh token");
    }

    const isTokenValid = await compareToken(data.refreshToken, storedToken.tokenHash);

    if (!isTokenValid) {
      throw new HttpError(401, "Invalid or expired refresh token");
    }

    const newTokenId = randomUUID();
    const newRefreshToken = generateRefreshToken(payload.userId, newTokenId);
    const newTokenHash = await hashToken(newRefreshToken);

    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() }
      }),
      prisma.refreshToken.create({
        data: {
          id: newTokenId,
          userId: payload.userId,
          tokenHash: newTokenHash,
          expiresAt: getRefreshTokenExpiresAt()
        }
      })
    ]);

    return {
      user: storedToken.user,
      accessToken: generateAccessToken(payload.userId),
      refreshToken: newRefreshToken
    };
  },

  logout: async (data: RefreshInput) => {
    const payload = verifyRefreshToken(data.refreshToken);

    await prisma.refreshToken.updateMany({
      where: {
        id: payload.tokenId,
        userId: payload.userId,
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    });
  }
};
