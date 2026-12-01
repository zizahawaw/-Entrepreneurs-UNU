import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { Toast, Modal, ImageField, StatusBadge } from '../../components/admin/AdminUI';
import { Save, Eye, Plus, Trash2, CheckCircle2 } from 'lucide-react';

const AboutAdmin = () => {
  const { refreshContent } = useContent();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    adminApi.getAbout().then((data) => setForm(data)).catch(() => {});
  }, []);

  const handleSave = async (statusOverride) => {
    setSaving(true);
    try {
      const payload = { ...form, status: statusOverride || form.status };
      const saved = await adminApi.saveAbout(payload);
      setForm(saved);
      await refreshContent();
      setToast({ type: 'success', message: statusOverride === 'published' ? 'Perubahan About EC dipublikasikan!' : 'Draft About EC tersimpan.' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menyimpan perubahan About EC.' });
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="ec-admin-card">Memuat data About EC...</div>;

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 className="ec-admin-page-title">About EC Management</h1>
            <StatusBadge status={form.status || 'published'} />
          </div>
          <p className="ec-admin-page-desc">Kelola profil organisasi, sejarah, visi & misi, nilai dasar, rekam jejak, dan dokumentasi.</p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setPreviewOpen(true)}>
            <Eye size={15} />
            <span>Preview</span>
          </button>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary" disabled={saving} onClick={() => handleSave('draft')}>
            <Save size={15} />
            <span>Save Draft</span>
          </button>
          <button type="button" className="ec-admin-btn ec-admin-btn-primary" disabled={saving} onClick={() => handleSave('published')}>
            <CheckCircle2 size={15} />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
        {/* Intro & Profile */}
        <div className="ec-admin-card">
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Introduction & Organization Profile</h2>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Tagline</label>
            <input type="text" className="ec-admin-input" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Introduction</label>
            <textarea className="ec-admin-textarea" value={form.introduction || ''} onChange={(e) => setForm({ ...form, introduction: e.target.value })} />
          </div>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Organization Profile</label>
            <textarea className="ec-admin-textarea" value={form.organizationProfile || ''} onChange={(e) => setForm({ ...form, organizationProfile: e.target.value })} />
          </div>
          <div className="ec-admin-field" style={{ marginBottom: 0 }}>
            <label className="ec-admin-label">History</label>
            <textarea className="ec-admin-textarea" value={form.history || ''} onChange={(e) => setForm({ ...form, history: e.target.value })} />
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="ec-admin-card">
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Vision & Mission</h2>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Vision</label>
            <textarea className="ec-admin-textarea" value={form.vision || ''} onChange={(e) => setForm({ ...form, vision: e.target.value })} />
          </div>
          <div className="ec-admin-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Mission Points</span>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() => setForm({ ...form, mission: [...(form.mission || []), ''] })}
            >
              <Plus size={14} /> Tambah Misi
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(form.mission || []).map((m, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="ec-admin-input"
                  value={m}
                  onChange={(e) => {
                    const next = [...form.mission];
                    next[idx] = e.target.value;
                    setForm({ ...form, mission: next });
                  }}
                />
                <button
                  type="button"
                  className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                  onClick={() => setForm({ ...form, mission: form.mission.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Organizational Values & Journey */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
          <div className="ec-admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Organizational Values</h2>
              <button
                type="button"
                className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                onClick={() => setForm({ ...form, values: [...(form.values || []), { title: '', desc: '' }] })}
              >
                <Plus size={14} /> Tambah
              </button>
            </div>
            {(form.values || []).map((val, idx) => (
              <div key={idx} style={{ padding: 12, borderRadius: 10, background: '#f8fbf9', marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    className="ec-admin-input"
                    placeholder="Nilai"
                    value={val.title}
                    onChange={(e) => {
                      const next = [...form.values];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm({ ...form, values: next });
                    }}
                  />
                  <button
                    type="button"
                    className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                    onClick={() => setForm({ ...form, values: form.values.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="ec-admin-input"
                  placeholder="Deskripsi"
                  value={val.desc}
                  onChange={(e) => {
                    const next = [...form.values];
                    next[idx] = { ...next[idx], desc: e.target.value };
                    setForm({ ...form, values: next });
                  }}
                />
              </div>
            ))}
          </div>

          <div className="ec-admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Our Journey</h2>
              <button
                type="button"
                className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
                onClick={() => setForm({ ...form, journey: [...(form.journey || []), { year: '', title: '', desc: '' }] })}
              >
                <Plus size={14} /> Tambah
              </button>
            </div>
            {(form.journey || []).map((item, idx) => (
              <div key={idx} style={{ padding: 12, borderRadius: 10, background: '#f8fbf9', marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    className="ec-admin-input"
                    style={{ width: 90 }}
                    placeholder="Tahun"
                    value={item.year}
                    onChange={(e) => {
                      const next = [...form.journey];
                      next[idx] = { ...next[idx], year: e.target.value };
                      setForm({ ...form, journey: next });
                    }}
                  />
                  <input
                    type="text"
                    className="ec-admin-input"
                    placeholder="Judul Milestone"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...form.journey];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm({ ...form, journey: next });
                    }}
                  />
                  <button
                    type="button"
                    className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                    onClick={() => setForm({ ...form, journey: form.journey.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="ec-admin-input"
                  placeholder="Deskripsi"
                  value={item.desc}
                  onChange={(e) => {
                    const next = [...form.journey];
                    next[idx] = { ...next[idx], desc: e.target.value };
                    setForm({ ...form, journey: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Documentation */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Documentation Gallery</h2>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() =>
                setForm({
                  ...form,
                  documentation: [...(form.documentation || []), { id: `doc-${Date.now()}`, title: 'Dokumentasi Baru', image: '' }]
                })
              }
            >
              <Plus size={14} /> Tambah Foto
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {(form.documentation || []).map((doc, idx) => (
              <div key={doc.id || idx} style={{ padding: 14, borderRadius: 12, border: '1px solid rgba(5,150,105,0.14)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>Foto #{idx + 1}</span>
                  <button
                    type="button"
                    className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                    onClick={() => setForm({ ...form, documentation: form.documentation.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="ec-admin-field">
                  <input
                    type="text"
                    className="ec-admin-input"
                    placeholder="Judul dokumentasi"
                    value={doc.title}
                    onChange={(e) => {
                      const next = [...form.documentation];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm({ ...form, documentation: next });
                    }}
                  />
                </div>
                <ImageField
                  label="Gambar"
                  value={doc.image}
                  onChange={(url) => {
                    const next = [...form.documentation];
                    next[idx] = { ...next[idx], image: url };
                    setForm({ ...form, documentation: next });
                  }}
                  onError={(msg) => setToast({ type: 'error', message: msg })}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Modal open={previewOpen} title="Preview About EC" onClose={() => setPreviewOpen(false)} large>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>{form.tagline}</div>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>{form.introduction}</p>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>{form.organizationProfile}</p>
          <h4 style={{ color: '#043e2e', marginBottom: 4 }}>Visi</h4>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>{form.vision}</p>
          <h4 style={{ color: '#043e2e', marginBottom: 4 }}>Misi</h4>
          <ul style={{ paddingLeft: 18 }}>
            {(form.mission || []).map((m, i) => (
              <li key={i} style={{ fontSize: 13.5, marginBottom: 4 }}>{m}</li>
            ))}
          </ul>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default AboutAdmin;
