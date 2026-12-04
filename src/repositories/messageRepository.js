import Message from '../models/Message.js';

export const messageRepository = {
  listByChannel: (channelId) =>
    Message.find({ channel: channelId })
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(500)
      .then((messages) => messages.reverse()),
  findById: (id) => Message.findById(id).populate('author', 'name').populate('channel', 'workspace'),
  create: (data) => Message.create(data),
  update: (id, content) => Message.findByIdAndUpdate(id, { content }, { new: true, runValidators: true }).populate('author', 'name'),
  delete: (id) => Message.findByIdAndDelete(id),
  deleteByChannel: (channelId) => Message.deleteMany({ channel: channelId })
};
