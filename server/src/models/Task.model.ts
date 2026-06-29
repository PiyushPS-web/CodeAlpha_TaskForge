import mongoose, { Document, Schema } from 'mongoose';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low' | 'none';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';

export interface IChecklistItem {
  _id: mongoose.Types.ObjectId;
  text: string;
  completed: boolean;
  completedAt?: Date;
  completedBy?: mongoose.Types.ObjectId;
}

export interface ISubtask {
  _id: mongoose.Types.ObjectId;
  title: string;
  status: TaskStatus;
  assignee?: mongoose.Types.ObjectId;
  dueDate?: Date;
}

export interface ITask extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  boardId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: mongoose.Types.ObjectId[];
  assignee?: mongoose.Types.ObjectId;
  reporter: mongoose.Types.ObjectId;
  dueDate?: Date;
  startDate?: Date;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  attachments: mongoose.Types.ObjectId[];
  checklist: IChecklistItem[];
  subtasks: ISubtask[];
  position: number;
  identifier?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ChecklistItemSchema = new Schema<IChecklistItem>({
  text: { type: String, required: true, maxlength: 200 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  completedBy: { type: Schema.Types.ObjectId, ref: 'User' },
});

const SubtaskSchema = new Schema<ISubtask>({
  title: { type: String, required: true, maxlength: 200 },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in_progress', 'in_review', 'done'],
    default: 'todo',
  },
  assignee: { type: Schema.Types.ObjectId, ref: 'User' },
  dueDate: { type: Date },
});

const TaskSchema = new Schema<ITask>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    boardId: {
      type: Schema.Types.ObjectId,
      ref: 'Board',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [500, 'Title cannot exceed 500 characters'],
    },
    description: {
      type: String,
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['backlog', 'todo', 'in_progress', 'in_review', 'done'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['urgent', 'high', 'medium', 'low', 'none'],
      default: 'none',
    },
    labels: [{ type: Schema.Types.ObjectId, ref: 'Label' }],
    assignee: { type: Schema.Types.ObjectId, ref: 'User' },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: { type: Date },
    startDate: { type: Date },
    estimatedTime: { type: Number, min: 0 },
    actualTime: { type: Number, min: 0 },
    attachments: [{ type: Schema.Types.ObjectId, ref: 'Attachment' }],
    checklist: [ChecklistItemSchema],
    subtasks: [SubtaskSchema],
    position: { type: Number, required: true, default: 0 },
    identifier: { type: String },
    completedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Task completion tracking
TaskSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    if (this.status === 'done' && !this.completedAt) {
      this.completedAt = new Date();
    } else if (this.status !== 'done') {
      this.completedAt = undefined;
    }
  }
  next();
});

// Virtual for checklist progress
TaskSchema.virtual('checklistProgress').get(function () {
  if (!this.checklist || this.checklist.length === 0) return 0;
  const done = this.checklist.filter((item) => item.completed).length;
  return Math.round((done / this.checklist.length) * 100);
});

TaskSchema.index({ projectId: 1, boardId: 1, position: 1 });
TaskSchema.index({ projectId: 1 });
TaskSchema.index({ boardId: 1 });
TaskSchema.index({ assignee: 1 });
TaskSchema.index({ reporter: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ status: 1 });
TaskSchema.index({ title: 'text', description: 'text' });

const Task = mongoose.model<ITask>('Task', TaskSchema);
export default Task;
