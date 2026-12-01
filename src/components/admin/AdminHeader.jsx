import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { adminApi } from '../../services/api';
import { Menu, Bell, ExternalLink, LogOut, Settings, ChevronDown } from 'lucide-react';

const ROUTE_TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/homepage': 'Homepage Management',
  '/admin/about': 'About EC',
  '/admin/programs': 'Program Management',
  '/admin/events': 'Event Management',
  '/admin/event-registrations': 'Event Registrations',
  '/admin/products': 'Product Management',
  '/admin/news': 'News Management',
  '/admin/achievements': 'Achievements & Works',
  '/admin/partners': 'Partner Management',
  '/admin/recruitment': 'Recruitment Settings',
  '/admin/applications': 'Recruitment Applications',
  '/admin/messages': 'Partnership Requests',
  '/admin/media': 'Media Library',
  '/admin/settings': 'Settings'
};

const AdminHeader = ({ onMobileOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [summary, setSummary] = useState({ newMessages: 0, pendingApplications: 0, activities: [] });

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((d) => {
        setSummary({
          newMessages: d?.counts?.newMessages || 0,
          pendingApplications: d?.counts?.pendingApplications || 0,
          activities: d?.activities?.slice(0, 4) || []
        });
      })
      .catch(() => {});
  }, [location.pathname]);

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Admin Panel';
  const totalNotif = summary.newMessages + summary.pendingApplications;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header className="ec-admin-topbar">
      <div className="ec-admin-topbar-left">
        <button type="button" className="ec-admin-mobile-toggle" onClick={onMobileOpen} aria-label="Open menu">
          <Menu size={20} />
        </button>

        <div className="ec-admin-breadcrumb">
          <Link to="/admin/dashboard" style={{ color: '#6b857c', textDecoration: 'none' }}>
            EC Admin
          </Link>
          <span>/</span>
          <strong>{currentTitle}</strong>
        </div>
      </div>

      <div className="ec-admin-topbar-right">
        <Link to="/" target="_blank" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm">
          <ExternalLink size={14} />
          <span>Lihat Website</span>
        </Link>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="ec-admin-icon-btn"
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={17} />
            {totalNotif > 0 && <span className="ec-admin-notif-dot" />}
          </button>

          {notifOpen && (
            <div className="ec-admin-dropdown-menu">
              <div style={{ padding: '8px 10px', fontSize: 12, fontWeight: 700, color: '#043e2e', borderBottom: '1px solid rgba(5,150,105,0.1)' }}>
                Notifikasi Terbaru ({totalNotif} baru)
              </div>
              <div style={{ maxHeight: 240, overflowY: 'auto', padding: '6px 0' }}>
                {summary.activities.length === 0 ? (
                  <div style={{ padding: 12, fontSize: 12, color: '#6b857c' }}>Belum ada aktivitas baru.</div>
                ) : (
                  summary.activities.map((act) => (
                    <div key={act.id} style={{ padding: '8px 10px', fontSize: 12, color: '#3a5249', borderBottom: '1px solid #f1f5f9' }}>
                      {act.text}
                    </div>
                  ))
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, paddingTop: 6 }}>
                <Link
                  to="/admin/applications"
                  onClick={() => setNotifOpen(false)}
                  className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                  style={{ flex: 1 }}
                >
                  Lamaran ({summary.pendingApplications})
                </Link>
                <Link
                  to="/admin/messages"
                  onClick={() => setNotifOpen(false)}
                  className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                  style={{ flex: 1 }}
                >
                  Mitra ({summary.newMessages})
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px 4px 5px',
              borderRadius: 999,
              border: '1px solid rgba(5,150,105,0.16)',
              background: '#ffffff',
              cursor: 'pointer'
            }}
          >
            <img src={user?.avatar || '/logo-ec.png'} alt={user?.name} className="ec-admin-avatar" style={{ width: 28, height: 28 }} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: '#043e2e' }}>{user?.name?.split(' ')[0] || 'Admin'}</span>
            <ChevronDown size={14} color="#6b857c" />
          </button>

          {profileOpen && (
            <div className="ec-admin-dropdown-menu" style={{ width: 220 }}>
              <div style={{ padding: '8px 10px', borderBottom: '1px solid rgba(5,150,105,0.1)', marginBottom: 4 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#043e2e' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: '#6b857c' }}>{user?.email}</div>
              </div>
              <Link
                to="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="ec-admin-nav-item"
                style={{ fontSize: 12.5, padding: '8px 10px' }}
              >
                <Settings size={15} />
                <span>Pengaturan & Akun</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="ec-admin-nav-item"
                style={{ width: '100%', border: 'none', background: 'none', color: '#dc2626', fontSize: 12.5, padding: '8px 10px', cursor: 'pointer' }}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
