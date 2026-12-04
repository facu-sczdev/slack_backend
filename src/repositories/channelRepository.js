import Channel from '../models/Channel.js';

export const channelRepository = {
  list: (workspace) => Channel.find({ workspace }).populate('createdBy', 'name').sort({ name: 1 }),
  findById: (id, workspace) => Channel.findOne({ _id: id, workspace }).populate('createdBy', 'name'),
  create: (data) => Channel.create(data),
  update: (id, data) => Channel.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  delete: (id) => Channel.findByIdAndDelete(id)
};
