import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, StatusBadge, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2, Bold, Italic, List } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Berita',
  thumbnail: '',
  shortDesc: '',
  content: '',
  author: 'Tim Media EC',
  publishedAt: new Date().toISOString().slice(0, 10),
  status: 'Draft',
  featured: false
};

const News = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshContent } = useContent();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getNews();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const isNew = searchParams.get('new') === '1';

  useEffect(() => {
    adminApi
      .getNews()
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
    return items.filter((n) => {
      const matchSearch = n.title.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || n.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  const appendFormatting = (snippet) => {
    setForm((prev) => ({ ...prev, content: (prev.content || '') + snippet }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setToast({ type: 'error', message: 'Judul artikel wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateNews(editing.id, form);
        setToast({ type: 'success', message: 'Artikel diperbarui.' });
      } else {
        await adminApi.createNews(form);
        setToast({ type: 'success', message: 'Artikel baru berhasil disimpan.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan artikel.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteNews(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Artikel dihapus.' });
      await load();
      await refreshContent();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Artikel',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.thumbnail && <img src={r.thumbnail} alt={r.title} style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} />}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e', maxWidth: 320 }}>{r.title}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category} • {r.author}</div>
          </div>
        </div>
      )
    },
    { key: 'publishedAt', label: 'Tanggal' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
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
          <h1 className="ec-admin-page-title">News Management</h1>
          <p className="ec-admin-page-desc">Tulis, edit, simpan draft, dan publikasikan artikel kegiatan Entrepreneurs Club.</p>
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
          <span>Tulis Artikel</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul artikel..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Semua Status</option>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Archived">Archived</option>
          </select>
        }
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Artikel' : 'Tulis Artikel Baru'}
        onClose={() => setModalOpen(false)}
        large
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="news-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Artikel'}
            </button>
          </>
        }
      >
        <form id="news-form" onSubmit={handleSave}>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Judul Artikel *</label>
            <input type="text" className="ec-admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <input type="text" className="ec-admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Penulis</label>
              <input type="text" className="ec-admin-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status</label>
              <select className="ec-admin-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Ringkasan Singkat</label>
            <input type="text" className="ec-admin-input" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="ec-admin-label" style={{ margin: 0 }}>Konten Artikel</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => appendFormatting(' **teks tebal** ')} title="Bold">
                  <Bold size={13} />
                </button>
                <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => appendFormatting(' *teks miring* ')} title="Italic">
                  <Italic size={13} />
                </button>
                <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => appendFormatting('\n- Poin daftar')} title="List">
                  <List size={13} />
                </button>
              </div>
            </div>
            <textarea className="ec-admin-textarea" style={{ minHeight: 150 }} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>

          <ImageField label="Thumbnail" folder="berita" value={form.thumbnail} onChange={(url) => setForm({ ...form, thumbnail: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#043e2e', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} style={{ accentColor: '#059669' }} />
            <span>Tampilkan sebagai Artikel Unggulan</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Artikel"
        message={`Yakin ingin menghapus artikel "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default News;
