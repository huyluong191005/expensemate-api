import { Router } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware";
import { validate } from "../../common/validators/validate";
import { reportsController } from "./reports.controller";
import { cashFlowSchema, categoryBreakdownSchema, monthlySummarySchema } from "./reports.schemas";

const router = Router();

router.use(requireAuth);

router.get("/monthly-summary", validate(monthlySummarySchema), reportsController.monthlySummary);
router.get("/category-breakdown", validate(categoryBreakdownSchema), reportsController.categoryBreakdown);
router.get("/cash-flow", validate(cashFlowSchema), reportsController.cashFlow);

export default router;
