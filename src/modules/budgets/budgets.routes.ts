import { Router } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware";
import { validate } from "../../common/validators/validate";
import { budgetIdSchema, createBudgetSchema, updateBudgetSchema } from "./budgets.schemas";
import { budgetsController } from "./budgets.controller";

const router = Router();

router.use(requireAuth);

router.post("/", validate(createBudgetSchema), budgetsController.create);
router.get("/", budgetsController.list);
router.get("/:id", validate(budgetIdSchema), budgetsController.getById);
router.patch("/:id", validate(updateBudgetSchema), budgetsController.update);
router.delete("/:id", validate(budgetIdSchema), budgetsController.delete);

export default router;
