import { useState } from 'react';
import toast from 'react-hot-toast';

interface SystemNotification {
  id: string;
  type: 'follow' | 'mention' | 'acceptance' | 'release' | 'comment';
  message: string;
  time: string;
  isRead: boolean;
  icon: string;
  color: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<SystemNotification[]>([
    {
      id: 'n1',
      type: 'follow',
      message: 'Alex Chen followed you.',
      time: '2 minutes ago',
      isRead: false,
      icon: 'person_add',
      color: 'var(--primary)'
    },
    {
      id: 'n2',
      type: 'mention',
      message: 'Sarah Williams mentioned you in a discussion.',
      time: '8 minutes ago',
      isRead: false,
      icon: 'alternate_email',
      color: 'var(--purple-700)'
    },
    {
      id: 'n3',
      type: 'acceptance',
      message: 'Your contributor application was accepted.',
      time: '25 minutes ago',
      isRead: false,
      icon: 'check_circle',
      color: '#15803d'
    },
    {
      id: 'n4',
      type: 'release',
      message: 'TaskForge v1.3.0 has been released.',
      time: '1 hour ago',
      isRead: false,
      icon: 'rocket_launch',
      color: 'var(--amber-700)'
    },
    {
      id: 'n5',
      type: 'comment',
      message: 'Emily Johnson commented on your roadmap.',
      time: '3 hours ago',
      isRead: true,
      icon: 'chat_bubble',
      color: 'var(--secondary)'
    }
  ]);

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    toast.success('All notifications marked as read');
  };

  const handleToggleRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n));
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--on-surface)' }}>Notifications</h1>
          <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0 }}>Stay updated with actions happening on your platform feed.</p>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={handleMarkAllRead}
          disabled={notifications.every(n => n.isRead)}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>done_all</span>
          Mark all as read
        </button>
      </div>

      {/* Notifications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => handleToggleRead(n.id)}
            className="glass-card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              cursor: 'pointer',
              background: n.isRead ? 'var(--surface-container-lowest)' : 'rgba(0, 74, 198, 0.03)',
              borderLeft: n.isRead ? '1px solid rgba(115, 118, 134, 0.15)' : `4px solid ${n.color}`,
              transition: 'var(--transition)'
            }}
          >
            {/* Notification Icon */}
            <span
              className="material-symbols-outlined"
              style={{
                color: n.color,
                background: `${n.color}15`,
                padding: 10,
                borderRadius: 'var(--radius)',
                fontSize: 22,
                flexShrink: 0
              }}
            >
              {n.icon}
            </span>

            {/* Notification Message */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: 13,
                fontWeight: n.isRead ? 500 : 600,
                color: 'var(--on-surface)',
                margin: 0,
                lineHeight: 1.4
              }}>
                {n.message}
              </p>
              <span style={{ fontSize: 11, color: 'var(--outline)', marginTop: 2, display: 'inline-block' }}>
                {n.time}
              </span>
            </div>

            {/* Read/Unread Indicator dot */}
            {!n.isRead && (
              <div style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: n.color,
                flexShrink: 0
              }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
