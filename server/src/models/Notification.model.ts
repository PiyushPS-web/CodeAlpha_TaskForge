import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType =
  | 'task_assigned'
  | 'task_updated'
  | 'task_completed'
  | 'comment_added'
  | 'mentioned'
  | 'project_invitation'
  | 'deadline_reminder'
  | 'workspace_invitation'
  | 'member_joined';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  receiver: mongoose.Types.ObjectId;
  sender?: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  entityId?: mongoose.Types.ObjectId;
  entityType?: 'task' | 'project' | 'workspace' | 'comment';
  link?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'task_assigned',
        'task_updated',
        'task_completed',
        'comment_added',
        'mentioned',
        'project_invitation',
        'deadline_reminder',
        'workspace_invitation',
        'member_joined',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    entityId: { type: Schema.Types.ObjectId },
    entityType: {
      type: String,
      enum: ['task', 'project', 'workspace', 'comment'],
    },
    link: { type: String },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

NotificationSchema.index({ receiver: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ receiver: 1 });
NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }); // TTL 30 days

const Notification = mongoose.model<INotification>(
  'Notification',
  NotificationSchema
);
export default Notification;
