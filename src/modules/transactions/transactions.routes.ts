import { Router } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware";
import { validate } from "../../common/validators/validate";
import { transactionsController } from "./transactions.controller";
import {
  createTransactionSchema,
  listTransactionsSchema,
  transactionIdSchema,
  updateTransactionSchema
} from "./transactions.schemas";

const router = Router();

router.use(requireAuth);

router.post("/", validate(createTransactionSchema), transactionsController.create);
router.get("/", validate(listTransactionsSchema), transactionsController.list);
router.get("/:id", validate(transactionIdSchema), transactionsController.getById);
router.patch("/:id", validate(updateTransactionSchema), transactionsController.update);
router.delete("/:id", validate(transactionIdSchema), transactionsController.delete);

export default router;
