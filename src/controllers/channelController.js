import { channelService } from '../services/channelService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listChannels = asyncHandler(async (_req, res) => {
  res.json({ channels: await channelService.list() });
});

export const getChannel = asyncHandler(async (req, res) => {
  res.json({ channel: await channelService.get(req.params.id) });
});

export const createChannel = asyncHandler(async (req, res) => {
  res.status(201).json({ channel: await channelService.create(req.body, req.user.id) });
});

export const updateChannel = asyncHandler(async (req, res) => {
  res.json({ channel: await channelService.update(req.params.id, req.body, req.user.id) });
});

export const deleteChannel = asyncHandler(async (req, res) => {
  await channelService.delete(req.params.id, req.user.id);
  res.status(204).end();
});
