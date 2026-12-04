import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { useAuth } from '../hooks/useAuth';
import '../styles/admin.css';

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDemo } = useAuth();

  return (
    <div className="ec-admin-root">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className={`ec-admin-main ${collapsed ? 'collapsed' : ''}`}>
        <AdminHeader onMobileOpen={() => setMobileOpen(true)} />
        {isDemo && (
          <div style={{ background: '#fef3c7', color: '#92400e', fontSize: 12.5, fontWeight: 600, padding: '8px 28px', borderBottom: '1px solid #fde68a' }}>
            Mode Preview Lokal (Data Dummy Frontend) — Backend belum terhubung, perubahan hanya tersimpan sementara di sesi browser ini.
          </div>
        )}
        <main className="ec-admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
