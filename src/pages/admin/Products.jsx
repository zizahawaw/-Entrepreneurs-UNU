import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { DataTable, Modal, ConfirmDialog, StatusBadge, ImageField, Toast } from '../../components/admin/AdminUI';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'Merchandise',
  description: '',
  image: '',
  price: 0,
  stock: 0,
  availability: 'Ready Stock',
  whatsappLink: '',
  marketplaceLink: '',
  featured: false
};

const Products = () => {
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
      const data = await adminApi.getProducts();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const isNew = searchParams.get('new') === '1';

  useEffect(() => {
    adminApi
      .getProducts()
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
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = catFilter === 'all' || p.category === catFilter;
      return matchSearch && matchCat;
    });
  }, [items, search, catFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setToast({ type: 'error', message: 'Nama produk wajib diisi.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateProduct(editing.id, form);
        setToast({ type: 'success', message: 'Produk diperbarui.' });
      } else {
        await adminApi.createProduct(form);
        setToast({ type: 'success', message: 'Produk baru ditambahkan.' });
      }
      setModalOpen(false);
      await load();
      await refreshContent();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan produk.') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Produk dihapus.' });
      await load();
      await refreshContent();
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Produk',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {r.image && <img src={r.image} alt={r.name} style={{ width: 44, height: 36, objectFit: 'cover', borderRadius: 6 }} />}
          <div>
            <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
            <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.category}</div>
          </div>
        </div>
      )
    },
    { key: 'price', label: 'Harga', render: (r) => <strong>Rp {Number(r.price || 0).toLocaleString('id-ID')}</strong> },
    { key: 'stock', label: 'Stok', render: (r) => `${r.stock ?? 0} pcs` },
    { key: 'availability', label: 'Ketersediaan', render: (r) => <StatusBadge status={r.availability} /> },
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
          <h1 className="ec-admin-page-title">Product Management</h1>
          <p className="ec-admin-page-desc">Kelola katalog merchandise, konveksi, F&B, dan produk konsinyasi mahasiswa.</p>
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
          <span>Tambah Produk</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama produk..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 180 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">Semua Kategori</option>
            {['Merchandise', 'Konveksi', 'F&B', 'Konsinyasi'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        }
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Produk' : 'Tambah Produk Baru'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" form="product-form" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Produk *</label>
              <input type="text" className="ec-admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Kategori</label>
              <select className="ec-admin-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Merchandise">Merchandise</option>
                <option value="Konveksi">Konveksi</option>
                <option value="F&B">F&B</option>
                <option value="Konsinyasi">Konsinyasi</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Harga (Rp)</label>
              <input type="number" className="ec-admin-input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Stok</label>
              <input type="number" className="ec-admin-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Ketersediaan</label>
              <select className="ec-admin-select" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                <option value="Ready Stock">Ready Stock</option>
                <option value="Pre-Order">Pre-Order</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi</label>
            <textarea className="ec-admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <ImageField label="Foto Produk" folder="produk" value={form.image} onChange={(url) => setForm({ ...form, image: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Link WhatsApp</label>
              <input type="text" className="ec-admin-input" placeholder="https://wa.me/62..." value={form.whatsappLink} onChange={(e) => setForm({ ...form, whatsappLink: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Link Marketplace</label>
              <input type="text" className="ec-admin-input" placeholder="https://shopee.co.id/..." value={form.marketplaceLink} onChange={(e) => setForm({ ...form, marketplaceLink: e.target.value })} />
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#043e2e', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} style={{ accentColor: '#059669' }} />
            <span>Tandai sebagai Produk Unggulan</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Produk"
        message={`Yakin ingin menghapus produk "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Products;
