import { HttpError } from "../../common/errors/http-error";
import { asyncHandler } from "../../common/utils/async-handler";
import { categoriesService } from "./categories.service";

const requireUserId = (userId?: string) => {
  if (!userId) {
    throw new HttpError(401, "Authentication required");
  }

  return userId;
};

export const categoriesController = {
  create: asyncHandler(async (req, res) => {
    const category = await categoriesService.create(requireUserId(req.user?.id), req.body);
    res.status(201).json(category);
  }),

  list: asyncHandler(async (req, res) => {
    const categories = await categoriesService.list(requireUserId(req.user?.id));
    res.json({ data: categories });
  }),

  getById: asyncHandler(async (req, res) => {
    const category = await categoriesService.getById(requireUserId(req.user?.id), req.params.id);
    res.json(category);
  }),

  update: asyncHandler(async (req, res) => {
    const category = await categoriesService.update(requireUserId(req.user?.id), req.params.id, req.body);
    res.json(category);
  }),

  delete: asyncHandler(async (req, res) => {
    await categoriesService.delete(requireUserId(req.user?.id), req.params.id);
    res.status(204).send();
  })
};
