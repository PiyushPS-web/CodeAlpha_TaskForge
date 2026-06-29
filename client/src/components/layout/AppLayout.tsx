import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import Sidebar from './Sidebar';

const pageTitles: Record<string, string> = {
  '/dashboard':     'Dashboard',
  '/workspaces':    'Workspaces',
  '/projects':      'Projects',
  '/my-tasks':      'My Tasks',
  '/notifications': 'Notifications',
  '/settings':      'Settings',
};

// Mock items for search indexing
const searchIndex = [
  { title: 'Dashboard overview', type: 'Page', link: '/dashboard' },
  { title: 'Workspaces management', type: 'Page', link: '/workspaces' },
  { title: 'Projects Board (Kanban)', type: 'Page', link: '/projects' },
  { title: 'Profile settings & preferences', type: 'Page', link: '/settings' },
  { title: 'Optimize database queries for global edge nodes', type: 'Task', link: '/projects' },
  { title: 'Update documentation for API v2 endpoints', type: 'Task', link: '/projects' },
  { title: 'Fix authentication leak in legacy mobile app', type: 'Task', link: '/projects' },
  { title: 'Redesign navigation shell for tablet viewports', type: 'Task', link: '/projects' },
  { title: 'Core Engine Audit project', type: 'Project', link: '/projects' },
  { title: 'Mobile App Redesign project', type: 'Project', link: '/projects' },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadNotifications, setUnreadNotifications] = useState(true);

  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = pageTitles[location.pathname] || 'TaskForge';

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  // Close modals on navigation
  useEffect(() => {
    setShowNotifications(false);
    setShowSearchModal(false);
    setSearchQuery('');
  }, [location.pathname]);

  const filteredSearch = searchIndex.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <div className="main-content" style={{ position: 'relative' }}>
        {/* Top Bar — matches Stitch header */}
        <header className="top-bar" style={{ position: 'relative', zIndex: 80 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>
              {pageTitle}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            {/* Search Toggle Button */}
            <button
              className="btn btn-ghost btn-icon"
              title="Search (Ctrl+K)"
              onClick={() => setShowSearchModal(true)}
              style={{ padding: 8 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--on-surface-variant)' }}>
                search
              </span>
            </button>

            {/* Notifications Toggle Button */}
            <button
              className={`btn btn-ghost btn-icon ${showNotifications ? 'active-glow' : ''}`}
              title="Notifications"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setUnreadNotifications(false); // clear dot on open
              }}
              style={{ padding: 8, position: 'relative' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--on-surface-variant)' }}>
                notifications
              </span>
              {/* Notification dot */}
              {unreadNotifications && (
                <span style={{
                  position: 'absolute', top: 7, right: 7,
                  width: 7, height: 7,
                  background: 'var(--error)',
                  borderRadius: '50%',
                  border: '1.5px solid var(--surface-container-lowest)',
                }} />
              )}
            </button>

            {/* User Avatar */}
            <div
              className="avatar avatar-sm"
              title={user?.name}
              onClick={() => navigate('/settings')}
              style={{ border: '2px solid rgba(0,74,198,0.2)', cursor: 'pointer' }}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                getInitials(user?.name || 'U')
              )}
            </div>

            {/* Floating Notifications Dropdown Panel */}
            {showNotifications && (
              <div className="glass-card" style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 8,
                width: 320, zIndex: 100, overflow: 'hidden', padding: 0,
                boxShadow: 'var(--shadow-lg)',
              }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(195,198,215,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--on-surface)' }}>Terminal Messages</span>
                  <button
                    onClick={() => setShowNotifications(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                  </button>
                </div>
                <div className="scroll-hide" style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {[
                    { id: 1, user: 'Alex Kim', text: 'completed task', highlight: 'Core Engine Audit', time: '5m ago' },
                    { id: 2, user: 'Sam Rivera', text: 'added comment to', highlight: 'Authentication Leak', time: '1h ago' },
                    { id: 3, user: 'Jordan Lee', text: 'moved', highlight: 'Database schema to Done', time: '3h ago' },
                  ].map((noti) => (
                    <div key={noti.id} style={{
                      padding: '12px 16px', borderBottom: '1px solid rgba(195,198,215,0.15)',
                      fontSize: 12.5, color: 'var(--on-surface-variant)', lineHeight: 1.4,
                    }}>
                      <span style={{ fontWeight: 600, color: 'var(--on-surface)' }}>{noti.user}</span>{' '}{noti.text}{' '}
                      <span style={{ color: 'var(--primary)', fontWeight: 500 }}>{noti.highlight}</span>
                      <div style={{ fontSize: 10.5, color: 'var(--outline)', marginTop: 4 }}>{noti.time}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '8px', background: 'var(--surface-container-low)', textAlign: 'center', borderTop: '1px solid rgba(195,198,215,0.2)' }}>
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="btn btn-ghost btn-sm" 
                    style={{ fontSize: 11, width: '100%', justifyContent: 'center', padding: '4px' }}
                  >
                    View active activity feed
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>

      {/* Floating Interactive Command Search Modal */}
      {showSearchModal && (
        <div className="modal-overlay" onClick={() => setShowSearchModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(195,198,215,0.3)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 22 }}>search</span>
              <input
                autoFocus
                className="input"
                placeholder="Search tasks, projects, settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ fontSize: 15, width: '100%', border: 'none', outline: 'none' }}
              />
              <button 
                onClick={() => setShowSearchModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
              </button>
            </div>

            <div className="scroll-hide" style={{ maxHeight: 320, overflowY: 'auto', padding: 8 }}>
              {filteredSearch.length > 0 ? (
                filteredSearch.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      navigate(item.link);
                      setShowSearchModal(false);
                    }}
                    style={{
                      padding: '10px 14px', borderRadius: 'var(--radius)',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      cursor: 'pointer', transition: 'var(--transition)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-container-low)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span className="material-symbols-outlined" style={{
                        fontSize: 18,
                        color: item.type === 'Page' ? 'var(--primary)' : item.type === 'Project' ? 'var(--tertiary)' : 'var(--outline)',
                      }}>
                        {item.type === 'Page' ? 'tag' : item.type === 'Project' ? 'folder' : 'assignment'}
                      </span>
                      <span className="truncate" style={{ fontSize: 13.5, color: 'var(--on-surface)' }}>{item.title}</span>
                    </div>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                      padding: '2px 6px', borderRadius: 4, letterSpacing: '0.04em',
                      background: 'var(--surface-container)', color: 'var(--on-surface-variant)',
                    }}>
                      {item.type}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--outline)', fontSize: 13.5 }}>
                  No match found for "{searchQuery}"
                </div>
              )}
            </div>
            
            <div style={{ padding: '10px 16px', background: 'var(--surface-container-low)', fontSize: 11, color: 'var(--outline)', borderTop: '1px solid rgba(195,198,215,0.25)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Use keywords to filter instantly</span>
              <span>ESC to cancel</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
