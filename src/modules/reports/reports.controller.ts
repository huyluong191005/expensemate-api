import { HttpError } from "../../common/errors/http-error";
import { asyncHandler } from "../../common/utils/async-handler";
import type { CashFlowQuery, MonthQuery } from "./reports.schemas";
import { reportsService } from "./reports.service";

const requireUserId = (userId?: string) => {
  if (!userId) {
    throw new HttpError(401, "Authentication required");
  }

  return userId;
};

export const reportsController = {
  monthlySummary: asyncHandler(async (req, res) => {
    const result = await reportsService.monthlySummary(
      requireUserId(req.user?.id),
      req.query as unknown as MonthQuery
    );
    res.json(result);
  }),

  categoryBreakdown: asyncHandler(async (req, res) => {
    const result = await reportsService.categoryBreakdown(
      requireUserId(req.user?.id),
      req.query as unknown as MonthQuery
    );
    res.json({ data: result });
  }),

  cashFlow: asyncHandler(async (req, res) => {
    const result = await reportsService.cashFlow(
      requireUserId(req.user?.id),
      req.query as unknown as CashFlowQuery
    );
    res.json({ data: result });
  })
};
