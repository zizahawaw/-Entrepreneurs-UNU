import { useState, useEffect } from 'react';
import { X, Search, ChevronLeft, ChevronRight, Upload, Image as ImageIcon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';

export const StatusBadge = ({ status }) => {
  const s = String(status || '').toLowerCase();
  let cls = 'ec-badge-gray';
  if (['active', 'published', 'upcoming', 'open', 'accepted', 'confirmed', 'completed', 'ready stock'].includes(s)) {
    cls = 'ec-badge-green';
  } else if (['coming soon', 'pending', 'under review', 'in progress', 'pre-order', 'soon', 'read'].includes(s)) {
    cls = 'ec-badge-amber';
  } else if (['ongoing', 'new'].includes(s)) {
    cls = 'ec-badge-blue';
  } else if (['cancelled', 'rejected', 'closed', 'out of stock', 'archived'].includes(s)) {
    cls = 'ec-badge-red';
  }
  return <span className={`ec-badge ${cls}`}>{status}</span>;
};

export const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  return (
    <div className={`ec-admin-toast ${toast.type === 'error' ? 'error' : ''}`} role="status">
      {toast.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
      <span>{toast.message}</span>
    </div>
  );
};

export const Modal = ({ open, title, onClose, children, footer, large = false }) => {
  if (!open) return null;
  return (
    <div className="ec-admin-modal-backdrop" onClick={onClose}>
      <div className={`ec-admin-modal ${large ? 'ec-admin-modal-lg' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="ec-admin-modal-header">
          <h3 style={{ fontSize: 17, fontWeight: 700, color: '#043e2e', margin: 0 }}>{title}</h3>
          <button type="button" className="ec-admin-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="ec-admin-modal-body">{children}</div>
        {footer && <div className="ec-admin-modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Hapus', onConfirm, onCancel, loading }) => (
  <Modal
    open={open}
    title={title || 'Konfirmasi Penghapusan'}
    onClose={onCancel}
    footer={
      <>
        <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={onCancel} disabled={loading}>
          Batal
        </button>
        <button type="button" className="ec-admin-btn ec-admin-btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Memproses...' : confirmLabel}
        </button>
      </>
    }
  >
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <div style={{ width: 42, height: 42, borderRadius: 10, background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <AlertTriangle size={20} />
      </div>
      <p style={{ fontSize: 14, color: '#3a5249', lineHeight: 1.6, margin: 0 }}>{message}</p>
    </div>
  </Modal>
);

export const ImageField = ({ label, value, onChange, onError, folder = 'lainnya' }) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [uploading, setUploading] = useState(false);

  const openPicker = async () => {
    setPickerOpen(true);
    try {
      const list = await adminApi.getMedia();
      setMediaList(list || []);
    } catch {
      setMediaList([]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onError?.('Format gambar harus PNG, JPG, atau WEBP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onError?.('Ukuran maksimal gambar adalah 2MB.');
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
      const uploaded = await adminApi.uploadMedia({
        file,
        folder,
        filename: file.name,
        name: file.name.replace(/\.[^.]+$/, ''),
        mimeType: file.type,
        dataBase64
      });
      onChange(uploaded.url);
    } catch (err) {
      onError?.(extractErrorMessage(err, 'Gagal mengunggah gambar.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="ec-admin-field">
      {label && <label className="ec-admin-label">{label}</label>}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="ec-admin-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="https://... atau unggah gambar"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="ec-admin-btn ec-admin-btn-secondary" style={{ cursor: 'pointer' }}>
          <Upload size={15} />
          <span>{uploading ? 'Mengunggah...' : 'Upload'}</span>
          <input type="file" accept="image/*" hidden onChange={handleFileUpload} disabled={uploading} />
        </label>
        <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={openPicker}>
          <ImageIcon size={15} />
          <span>Media</span>
        </button>
      </div>
      {value && (
        <div style={{ marginTop: 8 }}>
          <img
            src={value}
            alt="Preview"
            style={{ width: 120, height: 76, objectFit: 'cover', borderRadius: 8, border: '1px solid rgba(5,150,105,0.2)' }}
          />
        </div>
      )}

      <Modal open={pickerOpen} title="Pilih dari Media Library" onClose={() => setPickerOpen(false)} large>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14 }}>
          {mediaList.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange(m.url);
                setPickerOpen(false);
              }}
              style={{
                border: value === m.url ? '2px solid #059669' : '1px solid rgba(5,150,105,0.16)',
                borderRadius: 10,
                padding: 8,
                background: '#fff',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <img src={m.url} alt={m.name} style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6, marginBottom: 6 }} />
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#043e2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {m.name}
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export const DataTable = ({
  columns,
  rows,
  loading,
  search,
  onSearchChange,
  searchPlaceholder = 'Cari data...',
  filterSlot,
  emptyText = 'Belum ada data.',
  pageSize = 8
}) => {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="ec-admin-card" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(5,150,105,0.1)', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        {onSearchChange !== undefined && (
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
            <Search size={16} color="#6b857c" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="ec-admin-input"
              style={{ paddingLeft: 36 }}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setPage(1);
              }}
            />
          </div>
        )}
        {filterSlot && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>{filterSlot}</div>}
      </div>

      <div className="ec-admin-table-wrap">
        <table className="ec-admin-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#6b857c' }}>
                  Memuat data...
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#6b857c' }}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              paged.map((row) => (
                <tr key={row.id}>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {rows.length > pageSize && (
        <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(5,150,105,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5, color: '#5c756c' }}>
          <span>
            Menampilkan {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, rows.length)} dari {rows.length} data
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            <span style={{ padding: '5px 10px', fontWeight: 700, color: '#043e2e' }}>
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
