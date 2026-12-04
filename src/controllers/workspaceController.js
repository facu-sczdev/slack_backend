import { workspaceService } from '../services/workspaceService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listWorkspaces = asyncHandler(async (req, res) => {
  res.json({ workspaces: await workspaceService.listForUser(req.user.id) });
});

export const createWorkspace = asyncHandler(async (req, res) => {
  res.status(201).json({
    workspace: await workspaceService.create(req.body.name, req.user.id)
  });
});
