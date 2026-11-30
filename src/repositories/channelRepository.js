import Channel from '../models/Channel.js';

export const channelRepository = {
  list: () => Channel.find().populate('createdBy', 'name').sort({ name: 1 }),
  findById: (id) => Channel.findById(id).populate('createdBy', 'name'),
  create: (data) => Channel.create(data),
  update: (id, data) => Channel.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  delete: (id) => Channel.findByIdAndDelete(id)
};
