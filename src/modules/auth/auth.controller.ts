import { asyncHandler } from "../../common/utils/async-handler";
import { authService } from "./auth.service";

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  }),

  refresh: asyncHandler(async (req, res) => {
    const result = await authService.refresh(req.body);
    res.json(result);
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.body);
    res.status(204).send();
  }),

  me: asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
};
