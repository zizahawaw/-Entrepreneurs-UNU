import { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../../services/api';
import { DataTable, Modal, ConfirmDialog, StatusBadge, Toast } from '../../components/admin/AdminUI';
import { exportToCsv } from '../../utils/helpers';
import { Download, Eye, Trash2 } from 'lucide-react';

const Applications = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [notes, setNotes] = useState('');
  const [statusVal, setStatusVal] = useState('Pending');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getApplications();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    adminApi
      .getApplications()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((a) => {
      const matchSearch =
        (a.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (a.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (a.division || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  const openDetail = (row) => {
    setDetail(row);
    setNotes(row.adminNotes || '');
    setStatusVal(row.status || 'Pending');
  };

  const handleSaveDetail = async () => {
    if (!detail) return;
    setSaving(true);
    try {
      await adminApi.updateApplication(detail.id, { status: statusVal, adminNotes: notes });
      setToast({ type: 'success', message: 'Status dan catatan pendaftar diperbarui.' });
      setDetail(null);
      await load();
    } catch {
      setToast({ type: 'error', message: 'Gagal memperbarui data pendaftar.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteApplication(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Data lamaran dihapus.' });
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportToCsv(
      'recruitment-applications.csv',
      ['Ticket', 'Name', 'Email', 'WhatsApp', 'Study Program', 'Division', 'Status', 'Date'],
      filtered.map((a) => [a.ticketCode, a.name, a.email, a.whatsapp, a.studyProgram, a.division, a.status, a.createdAt])
    );
  };

  const columns = [
    {
      key: 'name',
      label: 'Pendaftar',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
          <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.email}</div>
        </div>
      )
    },
    { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'studyProgram', label: 'Program Studi' },
    { key: 'division', label: 'Divisi Pilihan' },
    { key: 'createdAt', label: 'Tanggal', render: (r) => new Date(r.createdAt).toLocaleDateString('id-ID') },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Aksi',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => openDetail(r)}>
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
          <h1 className="ec-admin-page-title">Recruitment Applications</h1>
          <p className="ec-admin-page-desc">Kelola dan seleksi calon anggota baru Entrepreneurs Club UNU Yogyakarta.</p>
        </div>
        <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={handleExport}>
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, email, atau divisi..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 170 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Semua Status</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        }
      />

      <Modal
        open={Boolean(detail)}
        title="Detail Pendaftar Rekrutmen"
        onClose={() => setDetail(null)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setDetail(null)}>Tutup</button>
            <button type="button" className="ec-admin-btn ec-admin-btn-primary" onClick={handleSaveDetail} disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Status & Catatan'}
            </button>
          </>
        }
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5 }}>
            <div><strong>Kode Tiket:</strong> {detail.ticketCode}</div>
            <div><strong>Nama:</strong> {detail.name}</div>
            <div><strong>Email:</strong> {detail.email}</div>
            <div><strong>WhatsApp:</strong> {detail.whatsapp}</div>
            <div><strong>Program Studi:</strong> {detail.studyProgram}</div>
            <div><strong>Divisi Pilihan:</strong> {detail.division}</div>
            <div><strong>Motivasi:</strong><p style={{ margin: '4px 0 0', color: '#3a5249', lineHeight: 1.6 }}>{detail.motivation || '—'}</p></div>
            <hr style={{ border: 'none', borderTop: '1px solid rgba(5,150,105,0.12)' }} />
            <div className="ec-admin-field" style={{ marginBottom: 0 }}>
              <label className="ec-admin-label">Status Seleksi</label>
              <select className="ec-admin-select" value={statusVal} onChange={(e) => setStatusVal(e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="ec-admin-field" style={{ marginBottom: 0 }}>
              <label className="ec-admin-label">Catatan Admin</label>
              <textarea className="ec-admin-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tambahkan catatan hasil wawancara/review..." />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Lamaran"
        message={`Hapus lamaran dari "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Applications;
