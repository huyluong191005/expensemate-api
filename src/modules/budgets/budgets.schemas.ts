import { z } from "zod";

const idParams = z.object({
  id: z.string().uuid()
});

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM format");

export const createBudgetSchema = {
  body: z.object({
    categoryId: z.string().uuid(),
    month: monthSchema,
    limitAmount: z.coerce.number().positive()
  })
};

export const updateBudgetSchema = {
  params: idParams,
  body: z
    .object({
      categoryId: z.string().uuid().optional(),
      month: monthSchema.optional(),
      limitAmount: z.coerce.number().positive().optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required"
    })
};

export const budgetIdSchema = {
  params: idParams
};

export type CreateBudgetInput = z.infer<typeof createBudgetSchema.body>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema.body>;
