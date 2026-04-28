import { HttpError } from "../../common/errors/http-error";
import { asyncHandler } from "../../common/utils/async-handler";
import { budgetsService } from "./budgets.service";

const requireUserId = (userId?: string) => {
  if (!userId) {
    throw new HttpError(401, "Authentication required");
  }

  return userId;
};

export const budgetsController = {
  create: asyncHandler(async (req, res) => {
    const budget = await budgetsService.create(requireUserId(req.user?.id), req.body);
    res.status(201).json(budget);
  }),

  list: asyncHandler(async (req, res) => {
    const budgets = await budgetsService.list(requireUserId(req.user?.id));
    res.json({ data: budgets });
  }),

  getById: asyncHandler(async (req, res) => {
    const budget = await budgetsService.getById(requireUserId(req.user?.id), req.params.id);
    res.json(budget);
  }),

  update: asyncHandler(async (req, res) => {
    const budget = await budgetsService.update(requireUserId(req.user?.id), req.params.id, req.body);
    res.json(budget);
  }),

  delete: asyncHandler(async (req, res) => {
    await budgetsService.delete(requireUserId(req.user?.id), req.params.id);
    res.status(204).send();
  })
};
