import { Router } from "express";

import { requireAuth } from "../../common/middleware/auth.middleware";
import { validate } from "../../common/validators/validate";
import { categoriesController } from "./categories.controller";
import { categoryIdSchema, createCategorySchema, updateCategorySchema } from "./categories.schemas";

const router = Router();

router.use(requireAuth);

router.post("/", validate(createCategorySchema), categoriesController.create);
router.get("/", categoriesController.list);
router.get("/:id", validate(categoryIdSchema), categoriesController.getById);
router.patch("/:id", validate(updateCategorySchema), categoriesController.update);
router.delete("/:id", validate(categoryIdSchema), categoriesController.delete);

export default router;
