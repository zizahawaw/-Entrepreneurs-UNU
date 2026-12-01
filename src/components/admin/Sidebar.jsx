import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  Info,
  Home,
  Briefcase,
  Calendar,
  Ticket,
  ShoppingBag,
  Newspaper,
  Award,
  Handshake,
  UserPlus,
  ClipboardList,
  MessageSquare,
  Image as ImageIcon,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const navGroups = [
  {
    label: 'MAIN MENU',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }
    ]
  },
  {
    label: 'CONTENT MANAGEMENT',
    items: [
      { to: '/admin/homepage', label: 'Homepage', icon: Home },
      { to: '/admin/about', label: 'About EC', icon: Info },
      { to: '/admin/programs', label: 'Programs', icon: Briefcase },
      { to: '/admin/events', label: 'Events', icon: Calendar },
      { to: '/admin/event-registrations', label: 'Event Registrations', icon: Ticket },
      { to: '/admin/products', label: 'Products', icon: ShoppingBag },
      { to: '/admin/news', label: 'News', icon: Newspaper },
      { to: '/admin/achievements', label: 'Achievements', icon: Award },
      { to: '/admin/partners', label: 'Partners', icon: Handshake }
    ]
  },
  {
    label: 'MEMBERSHIP',
    items: [
      { to: '/admin/recruitment', label: 'Recruitment', icon: UserPlus },
      { to: '/admin/applications', label: 'Applications', icon: ClipboardList }
    ]
  },
  {
    label: 'SYSTEM',
    items: [
      { to: '/admin/messages', label: 'Partnership Requests', icon: MessageSquare },
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
      { to: '/admin/settings', label: 'Settings', icon: Settings }
    ]
  }
];

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <>
      <div
        className={`ec-admin-mobile-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`ec-admin-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="ec-admin-sidebar-brand">
          <NavLink to="/admin/dashboard" className="ec-admin-brand-link" onClick={() => setMobileOpen(false)}>
            <img src="/logo-ec.png" alt="EC Logo" className="ec-admin-brand-logo" />
            {!collapsed && (
              <div className="ec-admin-brand-text">
                <span className="ec-admin-brand-title">EC Admin Panel</span>
                <span className="ec-admin-brand-sub">UNU Yogyakarta</span>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            className="ec-admin-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="ec-admin-nav-scroll">
          {navGroups.map((group) => (
            <div key={group.label} className="ec-admin-nav-group">
              <div className="ec-admin-nav-label">
                {collapsed ? '•••' : group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `ec-admin-nav-item ${isActive ? 'active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} style={{ flexShrink: 0 }} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="ec-admin-sidebar-footer">
          <div className="ec-admin-user-mini" style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <img
              src={user?.avatar || '/logo-ec.png'}
              alt={user?.name || 'Admin'}
              className="ec-admin-avatar"
            />
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#043e2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name || 'Admin EC'}
                </div>
                <div style={{ fontSize: 11, color: '#6b857c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.email || ''}
                </div>
              </div>
            )}
          </div>
          <button type="button" className="ec-admin-logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={15} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
