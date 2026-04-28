import { z } from "zod";

export const registerSchema = {
  body: z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).max(100)
  })
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1)
  })
};

export const refreshSchema = {
  body: z.object({
    refreshToken: z.string().min(1)
  })
};

export const logoutSchema = refreshSchema;

export type RegisterInput = z.infer<typeof registerSchema.body>;
export type LoginInput = z.infer<typeof loginSchema.body>;
export type RefreshInput = z.infer<typeof refreshSchema.body>;
