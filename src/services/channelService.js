import { channelRepository } from '../repositories/channelRepository.js';
import { messageRepository } from '../repositories/messageRepository.js';
import AppError from '../utils/AppError.js';

export const channelService = {
  list: (workspaceId) => channelRepository.list(workspaceId),
  async get(id, workspaceId) {
    const channel = await channelRepository.findById(id, workspaceId);
    if (!channel) throw new AppError('Canal no encontrado', 404);
    return channel;
  },
  async create(data, userId, workspaceId) {
    try {
      return await channelRepository.create({ ...data, createdBy: userId, workspace: workspaceId });
    } catch (error) {
      if (error.code === 11000) throw new AppError('Ya tienes un canal con ese nombre', 409);
      throw error;
    }
  },
  async update(id, data, userId, workspaceId) {
    const channel = await this.get(id, workspaceId);
    if (String(channel.createdBy._id || channel.createdBy) !== String(userId)) {
      throw new AppError('Solo quien creó el canal puede editarlo', 403);
    }
    try {
      return await channelRepository.update(id, data);
    } catch (error) {
      if (error.code === 11000) throw new AppError('Ya tienes un canal con ese nombre', 409);
      throw error;
    }
  },
  async delete(id, userId, workspaceId) {
    const channel = await this.get(id, workspaceId);
    if (String(channel.createdBy._id || channel.createdBy) !== String(userId)) {
      throw new AppError('Solo quien creó el canal puede eliminarlo', 403);
    }
    await messageRepository.deleteByChannel(id);
    await channelRepository.delete(id);
  }
};
