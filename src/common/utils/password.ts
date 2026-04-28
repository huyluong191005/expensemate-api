import bcrypt from "bcrypt";

import { env } from "../../config/env";

export const hashPassword = (password: string) => bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

export const comparePassword = (password: string, passwordHash: string) =>
  bcrypt.compare(password, passwordHash);

export const hashToken = (token: string) => bcrypt.hash(token, env.BCRYPT_SALT_ROUNDS);

export const compareToken = (token: string, tokenHash: string) => bcrypt.compare(token, tokenHash);
