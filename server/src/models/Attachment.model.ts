import mongoose, { Document, Schema } from 'mongoose';

export interface IAttachment extends Document {
  _id: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId;
  uploadedBy: mongoose.Types.ObjectId;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  cloudinaryPublicId: string;
  createdAt: Date;
}

const AttachmentSchema = new Schema<IAttachment>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
  },
  { timestamps: true }
);

AttachmentSchema.index({ taskId: 1 });

const Attachment = mongoose.model<IAttachment>('Attachment', AttachmentSchema);
export default Attachment;
