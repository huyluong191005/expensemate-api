import { TransactionType } from "@prisma/client";
import { z } from "zod";

const idParams = z.object({
  id: z.string().uuid()
});

const noteSchema = z.string().trim().max(500).nullable().optional();
const paymentMethodSchema = z.string().trim().max(100).nullable().optional();

export const createTransactionSchema = {
  body: z.object({
    categoryId: z.string().uuid(),
    type: z.nativeEnum(TransactionType),
    amount: z.coerce.number().positive(),
    note: noteSchema,
    paymentMethod: paymentMethodSchema,
    transactionDate: z.coerce.date()
  })
};

export const updateTransactionSchema = {
  params: idParams,
  body: z
    .object({
      categoryId: z.string().uuid().optional(),
      type: z.nativeEnum(TransactionType).optional(),
      amount: z.coerce.number().positive().optional(),
      note: noteSchema,
      paymentMethod: paymentMethodSchema,
      transactionDate: z.coerce.date().optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required"
    })
};

export const listTransactionsSchema = {
  query: z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().max(100).default(20),
      type: z.nativeEnum(TransactionType).optional(),
      categoryId: z.string().uuid().optional(),
      from: z.coerce.date().optional(),
      to: z.coerce.date().optional(),
      keyword: z.string().trim().max(100).optional(),
      sortBy: z.enum(["transactionDate", "amount", "createdAt"]).default("transactionDate"),
      sortOrder: z.enum(["asc", "desc"]).default("desc")
    })
    .refine((data) => !data.from || !data.to || data.from <= data.to, {
      message: "from must be before or equal to to"
    })
};

export const transactionIdSchema = {
  params: idParams
};

export type CreateTransactionInput = z.infer<typeof createTransactionSchema.body>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema.body>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsSchema.query>;
