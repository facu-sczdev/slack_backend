import { channelService } from '../services/channelService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listChannels = asyncHandler(async (req, res) => {
  res.json({ channels: await channelService.list(req.workspace._id) });
});

export const getChannel = asyncHandler(async (req, res) => {
  res.json({ channel: await channelService.get(req.params.id, req.workspace._id) });
});

export const createChannel = asyncHandler(async (req, res) => {
  res.status(201).json({ channel: await channelService.create(req.body, req.user.id, req.workspace._id) });
});

export const updateChannel = asyncHandler(async (req, res) => {
  res.json({ channel: await channelService.update(req.params.id, req.body, req.user.id, req.workspace._id) });
});

export const deleteChannel = asyncHandler(async (req, res) => {
  await channelService.delete(req.params.id, req.user.id, req.workspace._id);
  res.status(204).end();
});
