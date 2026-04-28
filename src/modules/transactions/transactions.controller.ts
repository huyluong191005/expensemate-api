import { HttpError } from "../../common/errors/http-error";
import { asyncHandler } from "../../common/utils/async-handler";
import type { ListTransactionsQuery } from "./transactions.schemas";
import { transactionsService } from "./transactions.service";

const requireUserId = (userId?: string) => {
  if (!userId) {
    throw new HttpError(401, "Authentication required");
  }

  return userId;
};

export const transactionsController = {
  create: asyncHandler(async (req, res) => {
    const transaction = await transactionsService.create(requireUserId(req.user?.id), req.body);
    res.status(201).json(transaction);
  }),

  list: asyncHandler(async (req, res) => {
    const result = await transactionsService.list(
      requireUserId(req.user?.id),
      req.query as unknown as ListTransactionsQuery
    );
    res.json(result);
  }),

  getById: asyncHandler(async (req, res) => {
    const transaction = await transactionsService.getById(requireUserId(req.user?.id), req.params.id);
    res.json(transaction);
  }),

  update: asyncHandler(async (req, res) => {
    const transaction = await transactionsService.update(
      requireUserId(req.user?.id),
      req.params.id,
      req.body
    );
    res.json(transaction);
  }),

  delete: asyncHandler(async (req, res) => {
    await transactionsService.delete(requireUserId(req.user?.id), req.params.id);
    res.status(204).send();
  })
};
