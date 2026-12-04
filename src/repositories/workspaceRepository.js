import Workspace from '../models/Workspace.js';
import Channel from '../models/Channel.js';

let defaultWorkspaceInitialization;

async function initializeDefaultWorkspace() {
  let workspace;
  try {
    workspace = await Workspace.findOneAndUpdate(
      { isDefault: true },
      { $setOnInsert: { name: 'Mi espacio de trabajo', isDefault: true } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    workspace = await Workspace.findOne({ isDefault: true });
  }

  await Channel.updateMany(
    { $or: [{ workspace: { $exists: false } }, { workspace: null }] },
    { $set: { workspace: workspace._id } }
  );

  try {
    await Channel.collection.dropIndex('name_1_createdBy_1');
  } catch (error) {
    if (error.code !== 27 && error.codeName !== 'IndexNotFound') throw error;
  }
  await Channel.collection.createIndex(
    { name: 1, createdBy: 1, workspace: 1 },
    { unique: true }
  );

  return workspace;
}

export const workspaceRepository = {
  ensureDefault() {
    if (!defaultWorkspaceInitialization) {
      defaultWorkspaceInitialization = initializeDefaultWorkspace();
    }
    return defaultWorkspaceInitialization;
  },
  listForUser: (userId, defaultWorkspaceId) =>
    Workspace.find({
      $or: [{ _id: defaultWorkspaceId }, { createdBy: userId }]
    }).sort({ isDefault: -1, name: 1 }),
  findById: (id) => Workspace.findById(id),
  create: (data) => Workspace.create(data)
};
