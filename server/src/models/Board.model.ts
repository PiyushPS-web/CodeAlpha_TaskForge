import mongoose, { Document, Schema } from 'mongoose';

export interface IBoard extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  title: string;
  position: number;
  color?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BoardSchema = new Schema<IBoard>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Board title is required'],
      trim: true,
      maxlength: [60, 'Board title cannot exceed 60 characters'],
    },
    position: {
      type: Number,
      required: true,
      default: 0,
    },
    color: {
      type: String,
      default: '#737686',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

BoardSchema.index({ projectId: 1, position: 1 });
BoardSchema.index({ projectId: 1 });

const Board = mongoose.model<IBoard>('Board', BoardSchema);
export default Board;
