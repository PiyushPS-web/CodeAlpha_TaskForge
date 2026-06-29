import mongoose, { Document, Schema } from 'mongoose';

export type ActivityAction =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'moved'
  | 'commented'
  | 'invited'
  | 'removed'
  | 'completed'
  | 'reopened'
  | 'archived'
  | 'restored'
  | 'assigned'
  | 'unassigned'
  | 'uploaded'
  | 'mentioned';

export interface IActivityLog extends Document {
  _id: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId;
  workspaceId?: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: ActivityAction;
  entityType: 'task' | 'project' | 'board' | 'comment' | 'workspace' | 'member' | 'attachment';
  entityId: mongoose.Types.ObjectId;
  entityTitle?: string;
  changes?: Record<string, { from: unknown; to: unknown }>;
  meta?: Record<string, unknown>;
  timestamp: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace' },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: [
        'created',
        'updated',
        'deleted',
        'moved',
        'commented',
        'invited',
        'removed',
        'completed',
        'reopened',
        'archived',
        'restored',
        'assigned',
        'unassigned',
        'uploaded',
        'mentioned',
      ],
      required: true,
    },
    entityType: {
      type: String,
      enum: ['task', 'project', 'board', 'comment', 'workspace', 'member', 'attachment'],
      required: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    entityTitle: { type: String },
    changes: { type: Schema.Types.Mixed },
    meta: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
    toJSON: { virtuals: true },
  }
);

ActivityLogSchema.index({ projectId: 1, timestamp: -1 });
ActivityLogSchema.index({ workspaceId: 1, timestamp: -1 });
ActivityLogSchema.index({ user: 1, timestamp: -1 });
ActivityLogSchema.index({ entityId: 1, timestamp: -1 });
ActivityLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // TTL 90 days

const ActivityLog = mongoose.model<IActivityLog>(
  'ActivityLog',
  ActivityLogSchema
);
export default ActivityLog;
