import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface NavItemConfig {
  icon: string;
  label: string;
  to: string;
}

const navItems: NavItemConfig[] = [
  { icon: 'home', label: 'Dashboard', to: '/dashboard' },
  { icon: 'rss_feed', label: 'Feed', to: '/feed' },
  { icon: 'forum', label: 'Discussions', to: '/discussions' },
  { icon: 'folder', label: 'Projects', to: '/projects' },
  { icon: 'assignment', label: 'My Tasks', to: '/my-tasks' },
  { icon: 'work', label: 'Careers', to: '/careers' },
  { icon: 'chat', label: 'Messages', to: '/messages' },
];

const bottomItems: NavItemConfig[] = [
  { icon: 'notifications', label: 'Notifications', to: '/notifications' },
  { icon: 'settings', label: 'Settings', to: '/settings' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo / Header */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 20 }}>layers</span>
        </div>
        {!collapsed && (
          <span style={{
            fontWeight: 700, fontSize: '0.9375rem', letterSpacing: '-0.01em',
            color: 'var(--primary)', flex: 1,
          }}>
            TaskForge
          </span>
        )}
        <button
          className="btn btn-ghost btn-icon"
          onClick={onToggle}
          title={collapsed ? 'Expand' : 'Collapse'}
          style={{ marginLeft: 'auto', padding: 6 }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--on-surface-variant)' }}>
            {collapsed ? 'chevron_right' : 'chevron_left'}
          </span>
        </button>
      </div>

      {/* Main Nav */}
      <nav className="sidebar-nav">
        <div>
          {!collapsed && <div className="nav-section-label">Main</div>}
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              data-tooltip={item.label}
              style={{ marginBottom: 2 }}
            >
              <span className="nav-item-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{item.icon}</span>
              </span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Bottom */}
      <div style={{ padding: '0 8px 8px', borderTop: '1px solid rgba(195,198,215,0.35)', paddingTop: 8 }}>
        {!collapsed && <div className="nav-section-label" style={{ padding: '6px 8px 4px' }}>Account</div>}
        {bottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            data-tooltip={item.label}
            style={{ marginBottom: 2 }}
          >
            <span className="nav-item-icon">
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{item.icon}</span>
            </span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {/* User Profile */}
        <div
          className="nav-item"
          onClick={handleLogout}
          data-tooltip={collapsed ? 'Logout' : undefined}
          id="sidebar-logout"
          style={{ marginTop: 4 }}
        >
          <div className="avatar avatar-sm" style={{ flexShrink: 0 }}>
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} />
            ) : (
              getInitials(user?.name || 'U')
            )}
          </div>
          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="truncate" style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--outline)', display: 'flex', alignItems: 'center', gap: 3 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 12 }}>logout</span>
                Sign out
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
