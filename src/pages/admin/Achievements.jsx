import { useState, useEffect, useMemo } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  category: 'Achievements',
  description: '',
  year: String(new Date().getFullYear()),
  image: '',
  documentation: '',
  featured: false
};

const Achievements = () => {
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
      const data = await adminApi.getAchievements();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    adminApi
      .getAchievements()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((a) => {
      const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === 'all' || a.category === catFilter;
      return matchSearch && matchCat;
    });
  }, [items, search, catFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setToast({ type: 'error', message: 'Judul pencapaian wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateAchievement(editing.id, form);
        setToast({ type: 'success', message: 'Pencapaian diperbarui.' });
      } else {
        await adminApi.createAchievement(form);
        setToast({ type: 'success', message: 'Pencapaian baru ditambahkan.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan pencapaian.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteAchievement(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Pencapaian dihapus.' });
      await load();
      await refreshContent();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Pencapaian / Karya',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.image && <img src={r.image} alt={r.title} style={{ width: 46, height: 36, objectFit: 'cover', borderRadius: 6 }} />}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.title}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category}</div>
          </div>
        </div>
      )
    },
    { key: 'year', label: 'Tahun' },
    { key: 'documentation', label: 'Dokumentasi' },
    { key: 'featured', label: 'Unggulan', render: (r) => (r.featured ? 'Ya' : '—') },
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
          <h1 className="ec-admin-page-title">Achievements & Works</h1>
          <p className="ec-admin-page-desc">Kelola penghargaan, karya mahasiswa, proyek unit bisnis, dan kontribusi kreatif.</p>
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
          <span>Tambah Pencapaian</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari pencapaian atau karya..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 190 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">Semua Kategori</option>
            <option value="Achievements">Achievements</option>
            <option value="Works & Creations">Works & Creations</option>
            <option value="Awards">Awards</option>
            <option value="Projects">Projects</option>
          </select>
        }
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Pencapaian' : 'Tambah Pencapaian Baru'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="ach-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="ach-form" onSubmit={handleSave}>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Judul *</label>
            <input type="text" className="ec-admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <select className="ec-admin-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Achievements">Achievements</option>
                <option value="Works & Creations">Works & Creations</option>
                <option value="Awards">Awards</option>
                <option value="Projects">Projects</option>
              </select>
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Tahun</label>
              <input type="text" className="ec-admin-input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi</label>
            <textarea className="ec-admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Keterangan Dokumentasi</label>
            <input type="text" className="ec-admin-input" value={form.documentation} onChange={(e) => setForm({ ...form, documentation: e.target.value })} />
          </div>

          <ImageField label="Gambar" folder="achievement" value={form.image} onChange={(url) => setForm({ ...form, image: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#043e2e', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} style={{ accentColor: '#059669' }} />
            <span>Tandai sebagai Unggulan</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pencapaian"
        message={`Hapus pencapaian "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Achievements;
