import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import { StatusBadge } from '../../components/admin/AdminUI';
import {
  Calendar,
  Briefcase,
  ShoppingBag,
  Newspaper,
  ClipboardList,
  MessageSquare,
  Plus,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState('applications');

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const counts = data?.counts || {};
  const statsCards = [
    { label: 'Total Events', value: counts.events ?? 0, sub: `${counts.eventRegistrations ?? 0} pendaftar`, icon: Calendar, to: '/admin/events' },
    { label: 'Total Programs', value: counts.programs ?? 0, sub: 'Program & unit usaha', icon: Briefcase, to: '/admin/programs' },
    { label: 'Total Products', value: counts.products ?? 0, sub: 'Katalog produk EC', icon: ShoppingBag, to: '/admin/products' },
    { label: 'Total News', value: counts.news ?? 0, sub: 'Artikel & publikasi', icon: Newspaper, to: '/admin/news' },
    { label: 'Recruitment Apps', value: counts.applications ?? 0, sub: `${counts.pendingApplications ?? 0} menunggu review`, icon: ClipboardList, to: '/admin/applications' },
    { label: 'Partnership Req', value: counts.partnerships ?? 0, sub: `${counts.newMessages ?? 0} pesan baru`, icon: MessageSquare, to: '/admin/messages' }
  ];

  return (
    <div>
      {/* Welcome Section */}
      <div
        className="ec-admin-card"
        style={{
          background: 'linear-gradient(135deg, #043e2e 0%, #065f46 100%)',
          color: '#ffffff',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#6ee7b7', marginBottom: 6 }}>
            {todayFormatted}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6, color: '#ffffff' }}>
            Welcome Back, Admin!
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', margin: 0 }}>
            Manage your Entrepreneurs Club website and keep everything up to date.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/events?new=1" className="ec-admin-btn" style={{ background: '#ffffff', color: '#043e2e' }}>
            <Plus size={15} />
            <span>Add New Event</span>
          </Link>
          <Link to="/admin/programs?new=1" className="ec-admin-btn" style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.28)' }}>
            <Plus size={15} />
            <span>Add New Program</span>
          </Link>
          <Link to="/admin/products?new=1" className="ec-admin-btn" style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.28)' }}>
            <Plus size={15} />
            <span>Add New Product</span>
          </Link>
          <Link to="/admin/news?new=1" className="ec-admin-btn" style={{ background: '#f97316', color: '#ffffff' }}>
            <Plus size={15} />
            <span>Write News</span>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="ec-admin-stat-grid">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="ec-admin-stat-card" style={{ textDecoration: 'none' }}>
              <div className="ec-admin-stat-icon">
                <Icon size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#5c756c' }}>{card.label}</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#043e2e', lineHeight: 1.2 }}>
                  {loading ? '—' : card.value}
                </div>
                <div style={{ fontSize: 11.5, color: '#059669', fontWeight: 600, marginTop: 2 }}>{card.sub}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Activities + Submissions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        {/* Recent Activities */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Aktivitas Terbaru</h2>
            <Clock size={16} color="#6b857c" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(data?.activities || []).length === 0 ? (
              <p style={{ fontSize: 13, color: '#6b857c' }}>Belum ada aktivitas tercatat.</p>
            ) : (
              data.activities.map((act) => (
                <div
                  key={act.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#f8fbf9',
                    border: '1px solid rgba(5,150,105,0.08)'
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1f3a31', marginBottom: 3 }}>{act.text}</div>
                  <div style={{ fontSize: 11, color: '#6b857c' }}>
                    {new Date(act.createdAt).toLocaleString('id-ID')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Pendaftaran & Pengajuan Terbaru</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                { key: 'applications', label: 'Rekrutmen' },
                { key: 'registrations', label: 'Event' },
                { key: 'partnerships', label: 'Mitra' }
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSubTab(t.key)}
                  className={`ec-admin-btn ec-admin-btn-sm ${subTab === t.key ? 'ec-admin-btn-primary' : 'ec-admin-btn-secondary'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {subTab === 'applications' &&
              (data?.recentApplications || []).map((item) => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(5,150,105,0.1)' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#043e2e' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#5c756c' }}>{item.division} • {item.studyProgram}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}

            {subTab === 'registrations' &&
              (data?.recentRegistrations || []).map((item) => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(5,150,105,0.1)' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#043e2e' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#5c756c' }}>{item.eventName} • {item.ticketCode}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}

            {subTab === 'partnerships' &&
              (data?.recentPartnerships || []).map((item) => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(5,150,105,0.1)' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#043e2e' }}>{item.company}</div>
                    <div style={{ fontSize: 12, color: '#5c756c' }}>{item.name} • {item.partnershipType}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
