import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

import { env } from "../../config/env";
import { HttpError } from "../errors/http-error";

type VerifiedJwtPayload = JwtPayload & {
  sub: string;
};

const assertJwtPayload = (decoded: string | JwtPayload): VerifiedJwtPayload => {
  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    throw new HttpError(401, "Invalid token payload");
  }

  return decoded as VerifiedJwtPayload;
};

const verifyJwtPayload = (token: string, secret: string) => {
  try {
    return assertJwtPayload(jwt.verify(token, secret));
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(401, "Invalid or expired token");
  }
};

const parseDurationToMilliseconds = (duration: string) => {
  const match = /^(\d+)([smhd])?$/.exec(duration.trim());

  if (!match) {
    throw new Error(`Unsupported duration format: ${duration}`);
  }

  const value = Number(match[1]);
  const unit = match[2] ?? "s";
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return value * multipliers[unit];
};

export const generateAccessToken = (userId: string) =>
  jwt.sign({}, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"]
  });

export const generateRefreshToken = (userId: string, tokenId: string) =>
  jwt.sign({ tokenId }, env.JWT_REFRESH_SECRET, {
    subject: userId,
    expiresIn: env.REFRESH_TOKEN_TTL as SignOptions["expiresIn"]
  });

export const verifyAccessToken = (token: string) => {
  const decoded = verifyJwtPayload(token, env.JWT_ACCESS_SECRET);
  return { userId: decoded.sub };
};

export const verifyRefreshToken = (token: string) => {
  const decoded = verifyJwtPayload(token, env.JWT_REFRESH_SECRET);

  if (typeof decoded.tokenId !== "string") {
    throw new HttpError(401, "Invalid refresh token payload");
  }

  return { userId: decoded.sub, tokenId: decoded.tokenId };
};

export const getRefreshTokenExpiresAt = () =>
  new Date(Date.now() + parseDurationToMilliseconds(env.REFRESH_TOKEN_TTL));
