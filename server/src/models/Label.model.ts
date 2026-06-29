import mongoose, { Document, Schema } from 'mongoose';

export interface ILabel extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  name: string;
  color: string;
  createdAt: Date;
}

const LabelSchema = new Schema<ILabel>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [40, 'Label name cannot exceed 40 characters'],
    },
    color: { type: String, required: true, default: '#737686' },
  },
  { timestamps: true }
);

LabelSchema.index({ projectId: 1 });

const Label = mongoose.model<ILabel>('Label', LabelSchema);
export default Label;
