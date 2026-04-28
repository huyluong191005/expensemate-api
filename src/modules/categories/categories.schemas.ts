import { CategoryType } from "@prisma/client";
import { z } from "zod";

const idParams = z.object({
  id: z.string().uuid()
});

export const createCategorySchema = {
  body: z.object({
    name: z.string().trim().min(1).max(100),
    type: z.nativeEnum(CategoryType),
    color: z.string().trim().max(32).optional().nullable(),
    icon: z.string().trim().max(64).optional().nullable()
  })
};

export const updateCategorySchema = {
  params: idParams,
  body: z
    .object({
      name: z.string().trim().min(1).max(100).optional(),
      type: z.nativeEnum(CategoryType).optional(),
      color: z.string().trim().max(32).optional().nullable(),
      icon: z.string().trim().max(64).optional().nullable()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required"
    })
};

export const categoryIdSchema = {
  params: idParams
};

export type CreateCategoryInput = z.infer<typeof createCategorySchema.body>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema.body>;
