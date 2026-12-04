import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

workspaceSchema.index(
  { isDefault: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } }
);
workspaceSchema.index({ createdBy: 1, name: 1 }, { unique: true });

export default mongoose.model('Workspace', workspaceSchema);
