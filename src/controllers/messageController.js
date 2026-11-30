import { messageService } from '../services/messageService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listMessages = asyncHandler(async (req, res) => {
  res.json({ messages: await messageService.list(req.params.channelId) });
});

export const createMessage = asyncHandler(async (req, res) => {
  res.status(201).json({
    message: await messageService.create(req.params.channelId, req.body.content, req.user.id)
  });
});

export const updateMessage = asyncHandler(async (req, res) => {
  res.json({ message: await messageService.update(req.params.id, req.body.content, req.user.id) });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  await messageService.delete(req.params.id, req.user.id);
  res.status(204).end();
});
