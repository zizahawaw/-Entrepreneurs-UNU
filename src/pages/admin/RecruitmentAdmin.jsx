import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { Toast, StatusBadge } from '../../components/admin/AdminUI';
import { Save, Plus, Trash2, Users } from 'lucide-react';

const RecruitmentAdmin = () => {
  const { refreshContent } = useContent();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    adminApi.getRecruitment().then((data) => setForm(data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await adminApi.saveRecruitment(form);
      setForm({ ...form, ...saved });
      await refreshContent();
      setToast({ type: 'success', message: 'Pengaturan rekrutmen berhasil disimpan!' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menyimpan pengaturan rekrutmen.' });
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="ec-admin-card">Memuat pengaturan rekrutmen...</div>;

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 className="ec-admin-page-title">Recruitment Management</h1>
            <StatusBadge status={form.isOpen ? 'Open' : 'Closed'} />
          </div>
          <p className="ec-admin-page-desc">Buka/tutup pendaftaran anggota baru, atur periode, persyaratan, dan divisi yang dibuka.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/applications" className="ec-admin-btn ec-admin-btn-secondary">
            <Users size={15} />
            <span>Lihat Pendaftar ({form.applicantsCount ?? 0})</span>
          </Link>
          <button type="button" className="ec-admin-btn ec-admin-btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={15} />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
        <div className="ec-admin-card">
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Status & Periode Pendaftaran</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Periode</label>
              <input type="text" className="ec-admin-input" value={form.periode || ''} onChange={(e) => setForm({ ...form, periode: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Tanggal Mulai</label>
              <input type="date" className="ec-admin-input" value={form.startDate || ''} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Tanggal Tutup</label>
              <input type="date" className="ec-admin-input" value={form.endDate || ''} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Status Rekrutmen</label>
              <select
                className="ec-admin-select"
                value={form.isOpen ? 'open' : 'closed'}
                onChange={(e) => setForm({ ...form, isOpen: e.target.value === 'open' })}
              >
                <option value="open">Dibuka (Open)</option>
                <option value="closed">Ditutup (Closed)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Persyaratan Pendaftaran</h2>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() => setForm({ ...form, requirements: [...(form.requirements || []), ''] })}
            >
              <Plus size={14} /> Tambah Syarat
            </button>
          </div>
          {(form.requirements || []).map((req, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                type="text"
                className="ec-admin-input"
                value={req}
                onChange={(e) => {
                  const next = [...form.requirements];
                  next[idx] = e.target.value;
                  setForm({ ...form, requirements: next });
                }}
              />
              <button
                type="button"
                className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                onClick={() => setForm({ ...form, requirements: form.requirements.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Divisi & Posisi</h2>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() =>
                setForm({
                  ...form,
                  divisions: [...(form.divisions || []), { id: `div-${Date.now()}`, name: '', desc: '', quota: 10 }]
                })
              }
            >
              <Plus size={14} /> Tambah Divisi
            </button>
          </div>
          {(form.divisions || []).map((div, idx) => (
            <div key={div.id || idx} style={{ padding: 14, borderRadius: 10, background: '#f8fbf9', marginBottom: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px auto', gap: 10, marginBottom: 8 }}>
                <input
                  type="text"
                  className="ec-admin-input"
                  placeholder="Nama Divisi"
                  value={div.name}
                  onChange={(e) => {
                    const next = [...form.divisions];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setForm({ ...form, divisions: next });
                  }}
                />
                <input
                  type="number"
                  className="ec-admin-input"
                  placeholder="Kuota"
                  value={div.quota || 10}
                  onChange={(e) => {
                    const next = [...form.divisions];
                    next[idx] = { ...next[idx], quota: Number(e.target.value) };
                    setForm({ ...form, divisions: next });
                  }}
                />
                <button
                  type="button"
                  className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                  onClick={() => setForm({ ...form, divisions: form.divisions.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <input
                type="text"
                className="ec-admin-input"
                placeholder="Deskripsi divisi"
                value={div.desc}
                onChange={(e) => {
                  const next = [...form.divisions];
                  next[idx] = { ...next[idx], desc: e.target.value };
                  setForm({ ...form, divisions: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default RecruitmentAdmin;
