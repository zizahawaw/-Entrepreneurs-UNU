import { useState, useEffect, useMemo } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { Modal, ConfirmDialog, Toast } from '../../components/admin/AdminUI';
import { Upload, Search, Copy, Trash2, Eye, Edit2 } from 'lucide-react';

const MediaLibrary = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [preview, setPreview] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameVal, setRenameVal] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState('lainnya');
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getMedia();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    adminApi
      .getMedia()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((m) => {
      const matchSearch = (m.name || '').toLowerCase().includes(search.toLowerCase()) || (m.filename || '').toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || m.mimeType === typeFilter;
      return matchSearch && matchType;
    });
  }, [items, search, typeFilter]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setToast({ type: 'error', message: 'Format gambar harus PNG, JPG, atau WEBP.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setToast({ type: 'error', message: 'Ukuran maksimal file 2MB.' });
      return;
    }
    setUploading(true);
    try {
      const dataBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await adminApi.uploadMedia({
        file,
        folder: uploadFolder,
        filename: file.name,
        name: file.name.replace(/\.[^.]+$/, ''),
        mimeType: file.type,
        dataBase64
      });
      setToast({ type: 'success', message: 'Gambar berhasil diunggah ke Supabase Storage.' });
      await load();
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal mengunggah gambar.') });
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = (url) => {
    navigator.clipboard.writeText(url);
    setToast({ type: 'success', message: 'URL gambar disalin ke clipboard.' });
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!renameTarget || !renameVal.trim()) return;
    await adminApi.renameMedia(renameTarget.id, renameVal.trim());
    setRenameTarget(null);
    setToast({ type: 'success', message: 'Nama file diperbarui.' });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminApi.deleteMedia(deleteTarget.id);
    setDeleteTarget(null);
    setToast({ type: 'success', message: 'Media dihapus.' });
    await load();
  };

  const formatSize = (bytes) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">Media Library</h1>
          <p className="ec-admin-page-desc">Kelola seluruh aset visual poster event, produk, berita, logo mitra, dan banner website.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="ec-admin-select" style={{ width: 170 }} value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>
            <option value="lainnya">Bucket: lainnya</option>
            <option value="event">Bucket: event</option>
            <option value="program">Bucket: program</option>
            <option value="produk">Bucket: produk</option>
            <option value="berita">Bucket: berita</option>
            <option value="mitra">Bucket: mitra</option>
            <option value="achievement">Bucket: achievement</option>
            <option value="about">Bucket: about</option>
          </select>
          <label className="ec-admin-btn ec-admin-btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={16} />
            <span>{uploading ? 'Mengunggah...' : 'Upload Image'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="ec-admin-card" style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 360 }}>
          <Search size={16} color="#6b857c" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="ec-admin-input"
            style={{ paddingLeft: 36 }}
            placeholder="Cari nama file..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="ec-admin-select" style={{ width: 180 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">Semua Format</option>
          <option value="image/jpeg">JPEG / JPG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WEBP</option>
          <option value="image/svg+xml">SVG</option>
        </select>
      </div>

      {loading ? (
        <div className="ec-admin-card">Memuat media...</div>
      ) : filtered.length === 0 ? (
        <div className="ec-admin-card" style={{ textAlign: 'center', color: '#6b857c' }}>Belum ada media ditemukan.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
          {filtered.map((m) => (
            <div key={m.id} className="ec-admin-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ height: 140, borderRadius: 10, overflow: 'hidden', background: '#f1f5f9', cursor: 'pointer' }} onClick={() => setPreview(m)}>
                <img src={m.url} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#043e2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {m.name}
                </div>
                <div style={{ fontSize: 11, color: '#6b857c' }}>
                  {m.mimeType?.replace('image/', '').toUpperCase()} • {formatSize(m.size)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" style={{ flex: 1 }} onClick={() => handleCopyUrl(m.url)} title="Copy URL">
                  <Copy size={13} />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                  onClick={() => setPreview(m)}
                  title="Preview"
                >
                  <Eye size={13} />
                </button>
                <button
                  type="button"
                  className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                  onClick={() => {
                    setRenameTarget(m);
                    setRenameVal(m.name);
                  }}
                  title="Rename"
                >
                  <Edit2 size={13} />
                </button>
                <button type="button" className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm" onClick={() => setDeleteTarget(m)} title="Delete">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(preview)} title={preview?.name || 'Preview'} onClose={() => setPreview(null)}>
        {preview && (
          <div>
            <img src={preview.url} alt={preview.name} style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 10, background: '#f8fbf9' }} />
            <div style={{ marginTop: 12, fontSize: 12.5, color: '#5c756c' }}>
              <div><strong>URL:</strong> {preview.url}</div>
              <div><strong>Format:</strong> {preview.mimeType} • <strong>Ukuran:</strong> {formatSize(preview.size)}</div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(renameTarget)}
        title="Ubah Nama Media"
        onClose={() => setRenameTarget(null)}
        footer={
          <>
            <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setRenameTarget(null)}>Batal</button>
            <button type="submit" form="rename-form" className="ec-admin-btn ec-admin-btn-primary">Simpan</button>
          </>
        }
      >
        <form id="rename-form" onSubmit={handleRename}>
          <div className="ec-admin-field" style={{ marginBottom: 0 }}>
            <label className="ec-admin-label">Nama Tampilan</label>
            <input type="text" className="ec-admin-input" value={renameVal} onChange={(e) => setRenameVal(e.target.value)} required />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Media"
        message={`Hapus aset "${deleteTarget?.name}" secara permanen?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default MediaLibrary;
