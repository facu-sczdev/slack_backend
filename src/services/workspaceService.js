import mongoose from 'mongoose';
import { workspaceRepository } from '../repositories/workspaceRepository.js';
import AppError from '../utils/AppError.js';

export const workspaceService = {
  async listForUser(userId) {
    const defaultWorkspace = await workspaceRepository.ensureDefault();
    return workspaceRepository.listForUser(userId, defaultWorkspace._id);
  },
  async create(name, userId) {
    try {
      return await workspaceRepository.create({ name, createdBy: userId });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError('Ya tienes un espacio de trabajo con ese nombre', 409);
      }
      throw error;
    }
  },
  async getForUser(id, userId) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('El identificador del espacio no es válido', 400);
    }

    const workspace = await workspaceRepository.findById(id);
    if (!workspace || (!workspace.isDefault && String(workspace.createdBy) !== String(userId))) {
      throw new AppError('Espacio de trabajo no encontrado', 404);
    }
    return workspace;
  }
};
