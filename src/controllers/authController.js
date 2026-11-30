import { authService } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  res.status(201).json(await authService.register(req.body));
});

export const verifyEmail = asyncHandler(async (req, res) => {
  res.json(await authService.verifyEmail(req.query.token));
});

export const login = asyncHandler(async (req, res) => {
  res.json(await authService.login(req.body));
});

export const profile = asyncHandler(async (req, res) => {
  res.json({ user: await authService.getProfile(req.user.id) });
});
