import { z } from "zod";

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM format");

export const monthlySummarySchema = {
  query: z.object({
    month: monthSchema
  })
};

export const categoryBreakdownSchema = monthlySummarySchema;

export const cashFlowSchema = {
  query: z
    .object({
      from: z.coerce.date(),
      to: z.coerce.date()
    })
    .refine((data) => data.from <= data.to, {
      message: "from must be before or equal to to"
    })
};

export type MonthQuery = z.infer<typeof monthlySummarySchema.query>;
export type CashFlowQuery = z.infer<typeof cashFlowSchema.query>;
