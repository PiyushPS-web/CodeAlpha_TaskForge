import Notification, { NotificationType } from '../models/Notification.model';
import mongoose from 'mongoose';

interface CreateNotificationInput {
  receiver: mongoose.Types.ObjectId;
  sender?: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  entityId?: mongoose.Types.ObjectId;
  entityType?: 'task' | 'project' | 'workspace' | 'comment';
  link?: string;
}

class NotificationService {
  /**
   * Create a notification and emit via socket if possible
   */
  async create(
    input: CreateNotificationInput,
    io?: import('socket.io').Server
  ): Promise<void> {
    try {
      const notification = await Notification.create(input);

      // Populate sender for socket emit
      await notification.populate('sender', 'name avatar');

      if (io) {
        io.to(`user:${input.receiver.toString()}`).emit(
          'notification:new',
          notification
        );
      }
    } catch (err) {
      console.error('[Notification] Failed to create:', err);
    }
  }

  /**
   * Create notifications for multiple receivers
   */
  async createBulk(
    receivers: mongoose.Types.ObjectId[],
    base: Omit<CreateNotificationInput, 'receiver'>,
    io?: import('socket.io').Server
  ): Promise<void> {
    const notifications = receivers.map((receiver) => ({ ...base, receiver }));
    try {
      await Notification.insertMany(notifications);
      if (io) {
        receivers.forEach((receiver) => {
          io.to(`user:${receiver.toString()}`).emit('notification:new', {
            ...base,
            receiver,
          });
        });
      }
    } catch (err) {
      console.error('[Notification] Bulk create failed:', err);
    }
  }

  /**
   * Get paginated notifications for a user
   */
  async getUserNotifications(
    userId: string,
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ receiver: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('sender', 'name avatar'),
      Notification.countDocuments({ receiver: userId }),
      Notification.countDocuments({ receiver: userId, isRead: false }),
    ]);
    return { notifications, total, unreadCount };
  }

  /**
   * Mark notifications as read
   */
  async markAsRead(userId: string, notificationIds?: string[]): Promise<void> {
    const filter: mongoose.FilterQuery<typeof Notification> = { receiver: userId };
    if (notificationIds?.length) {
      filter._id = { $in: notificationIds };
    }
    await Notification.updateMany(filter, {
      $set: { isRead: true, readAt: new Date() },
    });
  }
}

export default new NotificationService();
