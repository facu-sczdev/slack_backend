import mongoose from 'mongoose';

const channelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 280, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true }
  },
  { timestamps: true }
);

channelSchema.index({ name: 1, createdBy: 1, workspace: 1 }, { unique: true });

export default mongoose.model('Channel', channelSchema);
