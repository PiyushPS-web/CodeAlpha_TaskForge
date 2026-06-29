import mongoose from 'mongoose';
import ActivityLog, { ActivityAction } from '../models/ActivityLog.model';

interface CreateActivityOptions {
  projectId?: mongoose.Types.ObjectId;
  workspaceId?: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: ActivityAction;
  entityType: 'task' | 'project' | 'board' | 'comment' | 'workspace' | 'member' | 'attachment';
  entityId: mongoose.Types.ObjectId;
  entityTitle?: string;
  changes?: Record<string, { from: unknown; to: unknown }>;
  meta?: Record<string, unknown>;
}

/**
 * Create an activity log entry (fire-and-forget — errors are swallowed
 * so they never block the main request/response cycle).
 */
export const createActivity = async (
  options: CreateActivityOptions
): Promise<void> => {
  try {
    await ActivityLog.create({
      ...options,
      timestamp: new Date(),
    });
  } catch (err) {
    // Log but don't throw — activity logs must never fail a request
    console.error('[ActivityLog] Failed to create log entry:', err);
  }
};

/**
 * Build a human-readable description from an activity log document.
 */
export const formatActivityMessage = (
  action: ActivityAction,
  entityType: string,
  entityTitle?: string
): string => {
  const entity = entityTitle ? `"${entityTitle}"` : entityType;
  const messages: Record<string, string> = {
    created: `Created ${entity}`,
    updated: `Updated ${entity}`,
    deleted: `Deleted ${entity}`,
    moved: `Moved ${entity}`,
    commented: `Commented on ${entity}`,
    invited: `Invited member to ${entity}`,
    removed: `Removed member from ${entity}`,
    completed: `Completed ${entity}`,
    reopened: `Reopened ${entity}`,
    archived: `Archived ${entity}`,
    restored: `Restored ${entity}`,
    assigned: `Assigned ${entity}`,
    unassigned: `Unassigned from ${entity}`,
    uploaded: `Uploaded file to ${entity}`,
    mentioned: `Mentioned in ${entity}`,
  };
  return messages[action] || `${action} ${entity}`;
};
