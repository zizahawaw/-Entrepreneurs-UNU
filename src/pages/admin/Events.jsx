import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, StatusBadge, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'Seminar',
  shortDesc: '',
  fullDesc: '',
  poster: '',
  date: '',
  startTime: '09:00',
  endTime: '12:00',
  location: 'Kampus Terpadu UNU Yogyakarta',
  registrationLink: '',
  registrationStatus: 'open',
  status: 'Upcoming',
  displayOnHomepage: true,
  quota: 100
};

const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshContent } = useContent();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getEvents();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const isNew = searchParams.get('new') === '1';

  useEffect(() => {
    adminApi
      .getEvents()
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
    return items
      .filter((ev) => {
        const matchSearch =
          ev.name.toLowerCase().includes(search.toLowerCase()) ||
          (ev.location || '').toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || ev.status === statusFilter;
        const matchCat = catFilter === 'all' || ev.category === catFilter;
        return matchSearch && matchStatus && matchCat;
      })
      .sort((a, b) => {
        const da = new Date(a.date || 0).getTime();
        const db = new Date(b.date || 0).getTime();
        return sortOrder === 'asc' ? da - db : db - da;
      });
  }, [items, search, statusFilter, catFilter, sortOrder]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setToast({ type: 'error', message: 'Nama event wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateEvent(editing.id, form);
        setToast({ type: 'success', message: 'Event berhasil diperbarui.' });
      } else {
        await adminApi.createEvent(form);
        setToast({ type: 'success', message: 'Event baru berhasil dibuat.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan event.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteEvent(deleteTarget.id);
      setToast({ type: 'success', message: 'Event berhasil dihapus.' });
      setDeleteTarget(null);
      await load();
      await refreshContent();
    } catch {
      setToast({ type: 'error', message: 'Gagal menghapus event.' });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Event',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.poster && <img src={r.poster} alt={r.name} style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} />}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category} • {r.location}</div>
          </div>
        </div>
      )
    },
    { key: 'date', label: 'Tanggal', render: (r) => <span>{r.date} ({r.startTime}–{r.endTime})</span> },
    { key: 'status', label: 'Status Event', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'registrationStatus', label: 'Pendaftaran', render: (r) => <StatusBadge status={r.registrationStatus} /> },
    { key: 'featured', label: 'Homepage', render: (r) => (r.displayOnHomepage ? 'Unggulan' : '—') },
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
          <h1 className="ec-admin-page-title">Event Management</h1>
          <p className="ec-admin-page-desc">Kelola jadwal agenda, status pendaftaran, dan event unggulan di website publik.</p>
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
          <span>Tambah Event</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama event atau lokasi..."
        filterSlot={
          <>
            <select className="ec-admin-select" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Semua Status</option>
              {['Draft', 'Coming Soon', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select className="ec-admin-select" style={{ width: 150 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="all">Semua Kategori</option>
              {['Seminar', 'Workshop', 'Competition', 'Networking'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select className="ec-admin-select" style={{ width: 150 }} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="desc">Terbaru</option>
              <option value="asc">Terlama</option>
            </select>
          </>
        }
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Event' : 'Tambah Event Baru'}
        onClose={() => setModalOpen(false)}
        large
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="event-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Event'}
            </button>
          </>
        }
      >
        <form id="event-form" onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Event *</label>
              <input type="text" className="ec-admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Slug</label>
              <input type="text" className="ec-admin-input" placeholder="auto-generate jika kosong" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <select className="ec-admin-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Seminar">Seminar</option>
                <option value="Workshop">Workshop</option>
                <option value="Competition">Competition</option>
                <option value="Networking">Networking</option>
              </select>
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status Event</label>
              <select className="ec-admin-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['Draft', 'Coming Soon', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status Pendaftaran</label>
              <select className="ec-admin-select" value={form.registrationStatus} onChange={(e) => setForm({ ...form, registrationStatus: e.target.value })}>
                <option value="open">Open</option>
                <option value="soon">Registration Soon</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 120px 100px', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Tanggal</label>
              <input type="date" className="ec-admin-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Mulai</label>
              <input type="time" className="ec-admin-input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Selesai</label>
              <input type="time" className="ec-admin-input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kuota</label>
              <input type="number" className="ec-admin-input" value={form.quota} onChange={(e) => setForm({ ...form, quota: Number(e.target.value) })} />
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Lokasi</label>
            <input type="text" className="ec-admin-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi Singkat</label>
            <input type="text" className="ec-admin-input" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi Lengkap</label>
            <textarea className="ec-admin-textarea" value={form.fullDesc} onChange={(e) => setForm({ ...form, fullDesc: e.target.value })} />
          </div>

          <ImageField label="Poster Event" folder="event" value={form.poster} onChange={(url) => setForm({ ...form, poster: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#043e2e', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.displayOnHomepage} onChange={(e) => setForm({ ...form, displayOnHomepage: e.target.checked })} style={{ accentColor: '#059669' }} />
            <span>Tampilkan di Homepage</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Event"
        message={`Apakah Anda yakin ingin menghapus event "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Events;
