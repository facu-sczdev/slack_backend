import { channelRepository } from '../repositories/channelRepository.js';
import { messageRepository } from '../repositories/messageRepository.js';
import AppError from '../utils/AppError.js';

export const messageService = {
  async list(channelId, workspaceId) {
    if (!(await channelRepository.findById(channelId, workspaceId))) throw new AppError('Canal no encontrado', 404);
    return messageRepository.listByChannel(channelId);
  },
  async create(channelId, content, userId, workspaceId) {
    if (!(await channelRepository.findById(channelId, workspaceId))) throw new AppError('Canal no encontrado', 404);
    const message = await messageRepository.create({ channel: channelId, content, author: userId });
    return messageRepository.findById(message.id);
  },
  async update(id, content, userId, workspaceId) {
    const message = await messageRepository.findById(id);
    if (!message) throw new AppError('Mensaje no encontrado', 404);
    if (String(message.channel?.workspace) !== String(workspaceId)) throw new AppError('Mensaje no encontrado', 404);
    if (String(message.author._id) !== String(userId)) throw new AppError('Solo puedes editar tus mensajes', 403);
    return messageRepository.update(id, content);
  },
  async delete(id, userId, workspaceId) {
    const message = await messageRepository.findById(id);
    if (!message) throw new AppError('Mensaje no encontrado', 404);
    if (String(message.channel?.workspace) !== String(workspaceId)) throw new AppError('Mensaje no encontrado', 404);
    if (String(message.author._id) !== String(userId)) throw new AppError('Solo puedes eliminar tus mensajes', 403);
    await messageRepository.delete(id);
  }
};
