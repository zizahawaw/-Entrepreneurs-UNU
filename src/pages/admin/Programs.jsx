import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, StatusBadge, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'Bisnis & Retail',
  shortDesc: '',
  fullDesc: '',
  image: '',
  status: 'active',
  order: 1,
  displayOnHomepage: true
};

const Programs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshContent } = useContent();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getPrograms();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const isNew = searchParams.get('new') === '1';

  useEffect(() => {
    adminApi
      .getPrograms()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (isNew) {
      Promise.resolve().then(() => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
        setSearchParams({});
      });
    }
  }, [isNew, setSearchParams]);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === 'all' || p.category === catFilter;
      return matchSearch && matchCat;
    });
  }, [items, search, catFilter]);

  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...EMPTY_FORM, ...row });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setToast({ type: 'error', message: 'Nama program wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateProgram(editing.id, form);
        setToast({ type: 'success', message: 'Program berhasil diperbarui.' });
      } else {
        await adminApi.createProgram(form);
        setToast({ type: 'success', message: 'Program baru berhasil ditambahkan.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan program.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteProgram(deleteTarget.id);
      setToast({ type: 'success', message: 'Program berhasil dihapus.' });
      setDeleteTarget(null);
      await load();
      await refreshContent();
    } catch {
      setToast({ type: 'error', message: 'Gagal menghapus program.' });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'order', label: 'Urutan', render: (r) => <strong>#{r.order}</strong> },
    {
      key: 'name',
      label: 'Program',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.image && <img src={r.image} alt={r.name} style={{ width: 46, height: 36, objectFit: 'cover', borderRadius: 6 }} />}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category}</div>
          </div>
        </div>
      )
    },
    { key: 'shortDesc', label: 'Deskripsi Singkat', render: (r) => <span style={{ display: 'block', maxWidth: 280 }}>{r.shortDesc}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'home', label: 'Homepage', render: (r) => (r.displayOnHomepage ? 'Tampil' : 'Tersembunyi') },
    {
      key: 'actions',
      label: 'Aksi',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => openEdit(r)}>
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
          <h1 className="ec-admin-page-title">Program Management</h1>
          <p className="ec-admin-page-desc">Kelola 6 pilar program kerja dan unit usaha Entrepreneurs Club.</p>
        </div>
        <button type="button" className="ec-admin-btn ec-admin-btn-primary" onClick={openCreate}>
          <Plus size={16} />
          <span>Tambah Program</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama program..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 190 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        }
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Program' : 'Tambah Program Baru'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="program-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Program'}
            </button>
          </>
        }
      >
        <form id="program-form" onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Program *</label>
              <input type="text" className="ec-admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Slug</label>
              <input type="text" className="ec-admin-input" placeholder="auto-generate jika kosong" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <input type="text" className="ec-admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status</label>
              <select className="ec-admin-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Urutan</label>
              <input type="number" className="ec-admin-input" min={1} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi Singkat</label>
            <input type="text" className="ec-admin-input" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi Lengkap</label>
            <textarea className="ec-admin-textarea" value={form.fullDesc} onChange={(e) => setForm({ ...form, fullDesc: e.target.value })} />
          </div>

          <ImageField label="Featured Image" folder="program" value={form.image} onChange={(url) => setForm({ ...form, image: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#043e2e', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.displayOnHomepage} onChange={(e) => setForm({ ...form, displayOnHomepage: e.target.checked })} style={{ accentColor: '#059669' }} />
            <span>Tampilkan pada Halaman Home</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Program"
        message={`Apakah Anda yakin ingin menghapus program "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Programs;
