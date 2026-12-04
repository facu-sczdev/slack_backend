import { workspaceService } from '../services/workspaceService.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireWorkspace = asyncHandler(async (req, _res, next) => {
  const workspaceId = req.get('X-Workspace-Id');
  if (!workspaceId) throw new AppError('Selecciona un espacio de trabajo', 400);
  req.workspace = await workspaceService.getForUser(workspaceId, req.user.id);
  next();
});
