import { useState, useEffect, useMemo } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, StatusBadge, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  logo: '',
  logoText: '',
  category: 'F&B Beverage Partner',
  description: '',
  websiteUrl: '',
  collaborationDetails: '',
  displayStatus: 'published'
};

const Partners = () => {
  const { refreshContent } = useContent();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getPartners();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    adminApi
      .getPartners()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase())
    );
  }, [items, search]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setToast({ type: 'error', message: 'Nama mitra wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updatePartner(editing.id, form);
        setToast({ type: 'success', message: 'Data mitra diperbarui.' });
      } else {
        await adminApi.createPartner(form);
        setToast({ type: 'success', message: 'Mitra baru ditambahkan.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan data mitra.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deletePartner(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Mitra dihapus.' });
      await load();
      await refreshContent();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Mitra',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.logo ? (
            <img src={r.logo} alt={r.name} style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 6, border: '1px solid #e2e8f0' }} />
          ) : (
            <div style={{ width: 42, height: 42, borderRadius: 6, background: '#ecfdf5', color: '#043e2e', fontWeight: 800, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {r.logoText || r.name.slice(0, 5)}
            </div>
          )}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category}</div>
          </div>
        </div>
      )
    },
    { key: 'collaborationDetails', label: 'Detail Kolaborasi' },
    { key: 'displayStatus', label: 'Status', render: (r) => <StatusBadge status={r.displayStatus} /> },
    {
      key: 'actions',
      label: 'Aksi',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
            onClick={() => {
              setEditing(r);
              setForm({ ...EMPTY_FORM, ...r });
              setModalOpen(true);
            }}
          >
            <Edit2 size={13} />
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
          <h1 className="ec-admin-page-title">Partner Management</h1>
          <p className="ec-admin-page-desc">Kelola mitra F&B, koperasi, institusi, dan sponsor kolaboratif EC UNU Yogyakarta.</p>
        </div>
        <button
          type="button"
          className="ec-admin-btn ec-admin-btn-primary"
          onClick={() => {
            setEditing(null);
            setForm(EMPTY_FORM);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>Tambah Mitra</span>
        </button>
      </div>

      <DataTable columns={columns} rows={filtered} loading={loading} search={search} onSearchChange={setSearch} searchPlaceholder="Cari nama mitra..." />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Mitra' : 'Tambah Mitra Baru'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="partner-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Mitra'}
            </button>
          </>
        }
      >
        <form id="partner-form" onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Mitra *</label>
              <input type="text" className="ec-admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Teks Logo</label>
              <input type="text" className="ec-admin-input" placeholder="SOSRO" value={form.logoText} onChange={(e) => setForm({ ...form, logoText: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <input type="text" className="ec-admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status Tampil</label>
              <select className="ec-admin-select" value={form.displayStatus} onChange={(e) => setForm({ ...form, displayStatus: e.target.value })}>
                <option value="published">Published</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi</label>
            <textarea className="ec-admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Detail Kolaborasi</label>
            <input type="text" className="ec-admin-input" value={form.collaborationDetails} onChange={(e) => setForm({ ...form, collaborationDetails: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Website URL</label>
            <input type="text" className="ec-admin-input" placeholder="https://..." value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} />
          </div>

          <ImageField label="Logo Mitra" folder="mitra" value={form.logo} onChange={(url) => setForm({ ...form, logo: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Mitra"
        message={`Hapus mitra "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Partners;
