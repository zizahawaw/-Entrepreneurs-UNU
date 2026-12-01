import { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../../services/api';
import { DataTable, Modal, ConfirmDialog, StatusBadge, Toast } from '../../components/admin/AdminUI';
import { Eye, Trash2 } from 'lucide-react';

const Messages = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getPartnerships();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    adminApi
      .getPartnerships()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((m) => {
      const matchSearch =
        (m.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (m.company || '').toLowerCase().includes(search.toLowerCase()) ||
        (m.partnershipType || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.updatePartnership(id, { status });
      setToast({ type: 'success', message: 'Status pengajuan diperbarui.' });
      await load();
    } catch {
      setToast({ type: 'error', message: 'Gagal memperbarui status.' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deletePartnership(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Pengajuan kerja sama dihapus.' });
      await load();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Pengirim',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
          <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.company}</div>
        </div>
      )
    },
    { key: 'email', label: 'Kontak', render: (r) => <div><div>{r.email}</div><div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.whatsapp}</div></div> },
    { key: 'partnershipType', label: 'Jenis Kerja Sama' },
    { key: 'createdAt', label: 'Tanggal', render: (r) => new Date(r.createdAt).toLocaleDateString('id-ID') },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <select
          className="ec-admin-select"
          style={{ width: 130, padding: '5px 8px', fontSize: 12 }}
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
        >
          <option value="New">New</option>
          <option value="Read">Read</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      )
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
            onClick={() => {
              setDetail(r);
              if (r.status === 'New') handleStatusChange(r.id, 'Read');
            }}
          >
            <Eye size={13} />
          </button>
          <button type="button" className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 size={13} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">Partnership Requests & Messages</h1>
          <p className="ec-admin-page-desc">Kelola pengajuan kolaborasi dan pesan yang masuk dari halaman Mitra.</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, instansi, atau jenis kerja sama..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 170 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Semua Status</option>
            <option value="New">New</option>
            <option value="Read">Read</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        }
      />

      <Modal open={Boolean(detail)} title="Detail Pengajuan Kerja Sama" onClose={() => setDetail(null)}>
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
            <div><strong>Nama Narahubung:</strong> {detail.name}</div>
            <div><strong>Organisasi / Perusahaan:</strong> {detail.company}</div>
            <div><strong>Email:</strong> {detail.email}</div>
            <div><strong>WhatsApp:</strong> {detail.whatsapp}</div>
            <div><strong>Jenis Kerja Sama:</strong> {detail.partnershipType}</div>
            <div><strong>Status:</strong> <StatusBadge status={detail.status} /></div>
            <div><strong>Tanggal Pengajuan:</strong> {new Date(detail.createdAt).toLocaleString('id-ID')}</div>
            <div style={{ marginTop: 6, padding: 14, borderRadius: 10, background: '#f8fbf9', border: '1px solid rgba(5,150,105,0.12)' }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>Pesan / Rencana Kolaborasi:</strong>
              <p style={{ margin: 0, lineHeight: 1.6, color: '#3a5249' }}>{detail.message || '—'}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pengajuan"
        message={`Hapus pengajuan kerja sama dari "${deleteTarget?.company}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Messages;
