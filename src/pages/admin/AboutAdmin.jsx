import { useState, useEffect } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { Toast, ImageField } from '../../components/admin/AdminUI';
import { Save, Plus, Trash2 } from 'lucide-react';

const AboutAdmin = () => {
  const { refreshContent } = useContent();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    adminApi
      .getAbout()
      .then((data) => setForm(data))
      .catch((err) => setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal memuat data About EC.') }));
  }, []);

  const taglineWords = (form?.tagline || '').trim().split(/\s+/).filter(Boolean).length;

  const handleSave = async (e) => {
    e.preventDefault();
    if (taglineWords < 20 || taglineWords > 30) {
      setToast({ type: 'error', message: `Tagline harus terdiri dari 20–30 kata (saat ini ${taglineWords} kata).` });
      return;
    }
    setSaving(true);
    try {
      const saved = await adminApi.saveAbout(form);
      setForm(saved);
      await refreshContent();
      setToast({ type: 'success', message: 'Profil About EC berhasil disimpan ke database!' });
    } catch (err) {
      setToast({ type: 'error', message: extractErrorMessage(err, 'Gagal menyimpan perubahan About EC.') });
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="ec-admin-card">Memuat data About EC dari database...</div>;

  return (
    <form onSubmit={handleSave}>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">About EC</h1>
          <p className="ec-admin-page-desc">Kelola profil organisasi, visi, misi, dan rekam jejak (output) yang tersimpan langsung di database.</p>
        </div>
        <button type="submit" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
          <Save size={15} />
          <span>{saving ? 'Menyimpan...' : 'Simpan ke Database'}</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
        {/* 1. Profil Organisasi */}
        <div className="ec-admin-card">
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Profil Organisasi</h2>

          <div className="ec-admin-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="ec-admin-label" style={{ margin: 0 }}>Tagline (20–30 kata) *</label>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: taglineWords >= 20 && taglineWords <= 30 ? '#059669' : '#dc2626'
                }}
              >
                {taglineWords} / 20–30 kata
              </span>
            </div>
            <textarea
              className="ec-admin-textarea"
              style={{ minHeight: 72 }}
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              required
            />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Deskripsi Singkat *</label>
            <textarea
              className="ec-admin-textarea"
              value={form.introduction || ''}
              onChange={(e) => setForm({ ...form, introduction: e.target.value })}
              required
            />
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Visi Organisasi *</label>
            <textarea
              className="ec-admin-textarea"
              value={form.vision || ''}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              required
            />
          </div>

          <div className="ec-admin-field" style={{ marginBottom: 0 }}>
            <label className="ec-admin-label">WhatsApp Katalog Default</label>
            <input
              type="text"
              className="ec-admin-input"
              placeholder="Contoh: 083824695561"
              value={form.wa_katalog_default || ''}
              onChange={(e) => setForm({ ...form, wa_katalog_default: e.target.value })}
            />
          </div>
        </div>

        {/* 2. Misi Organisasi */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Misi Organisasi</h2>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() => setForm({ ...form, mission: [...(form.mission || []), ''] })}
            >
              <Plus size={14} /> Tambah Misi
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(form.mission || []).length === 0 ? (
              <div style={{ fontSize: 13, color: '#6b857c' }}>Belum ada poin misi. Klik "Tambah Misi" untuk menambahkan.</div>
            ) : (
              (form.mission || []).map((m, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="ec-admin-input"
                    placeholder={`Poin misi #${idx + 1}`}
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
              ))
            )}
          </div>
        </div>

        {/* 3. Journey & Milestones (about_journey) */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Journey &amp; Milestones</h2>
              <p style={{ fontSize: 12.5, color: '#6b857c', margin: '4px 0 0' }}>
                Timeline perjalanan organisasi yang tampil pada halaman Tentang Kami.
              </p>
            </div>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() =>
                setForm({
                  ...form,
                  journey: [...(form.journey || []), { tahun: String(new Date().getFullYear()), judul: '', deskripsi: '' }]
                })
              }
            >
              <Plus size={14} /> Tambah Milestone
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
            {(form.journey || []).length === 0 ? (
              <div style={{ fontSize: 13, color: '#6b857c' }}>Belum ada milestone. Klik "Tambah Milestone" untuk menambahkan.</div>
            ) : (
              (form.journey || []).map((item, idx) => (
                <div key={item.id || idx} style={{ padding: 14, borderRadius: 12, background: '#f8fbf9', border: '1px solid rgba(5,150,105,0.12)' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      type="text"
                      className="ec-admin-input"
                      style={{ width: 110 }}
                      placeholder="Tahun"
                      value={item.tahun}
                      onChange={(e) => {
                        const next = [...form.journey];
                        next[idx] = { ...next[idx], tahun: e.target.value };
                        setForm({ ...form, journey: next });
                      }}
                    />
                    <input
                      type="text"
                      className="ec-admin-input"
                      placeholder="Judul Milestone"
                      value={item.judul}
                      onChange={(e) => {
                        const next = [...form.journey];
                        next[idx] = { ...next[idx], judul: e.target.value };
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
                  <textarea
                    className="ec-admin-textarea"
                    style={{ minHeight: 64 }}
                    placeholder="Deskripsi milestone"
                    value={item.deskripsi}
                    onChange={(e) => {
                      const next = [...form.journey];
                      next[idx] = { ...next[idx], deskripsi: e.target.value };
                      setForm({ ...form, journey: next });
                    }}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        {/* 4. Our Contributions & Dokumentasi (about_output) */}
        <div className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>Our Contributions &amp; Dokumentasi</h2>
              <p style={{ fontSize: 12.5, color: '#6b857c', margin: '4px 0 0' }}>
                Kontribusi nyata &amp; galeri dokumentasi organisasi di halaman Tentang Kami.
              </p>
            </div>
            <button
              type="button"
              className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm"
              onClick={() =>
                setForm({
                  ...form,
                  output: [
                    ...(form.output || []),
                    { tahun: new Date().getFullYear(), judul: '', deskripsi: '', gambar_url: '' }
                  ]
                })
              }
            >
              <Plus size={14} /> Tambah Item
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {(form.output || []).length === 0 ? (
              <div style={{ fontSize: 13, color: '#6b857c' }}>Belum ada item rekam jejak. Klik "Tambah Item" untuk menambahkan.</div>
            ) : (
              (form.output || []).map((item, idx) => (
                <div key={item.id || idx} style={{ padding: 14, borderRadius: 12, background: '#f8fbf9', border: '1px solid rgba(5,150,105,0.12)' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <input
                      type="number"
                      className="ec-admin-input"
                      style={{ width: 92 }}
                      placeholder="Tahun"
                      min={1900}
                      max={2100}
                      value={item.tahun}
                      onChange={(e) => {
                        const next = [...form.output];
                        next[idx] = { ...next[idx], tahun: Number(e.target.value) };
                        setForm({ ...form, output: next });
                      }}
                    />
                    <input
                      type="text"
                      className="ec-admin-input"
                      placeholder="Judul milestone / dokumentasi"
                      value={item.judul}
                      onChange={(e) => {
                        const next = [...form.output];
                        next[idx] = { ...next[idx], judul: e.target.value };
                        setForm({ ...form, output: next });
                      }}
                    />
                    <button
                      type="button"
                      className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm"
                      onClick={() => setForm({ ...form, output: form.output.filter((_, i) => i !== idx) })}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="ec-admin-field">
                    <textarea
                      className="ec-admin-textarea"
                      style={{ minHeight: 68 }}
                      placeholder="Deskripsi singkat"
                      value={item.deskripsi}
                      onChange={(e) => {
                        const next = [...form.output];
                        next[idx] = { ...next[idx], deskripsi: e.target.value };
                        setForm({ ...form, output: next });
                      }}
                    />
                  </div>

                  <ImageField
                    label="Foto Dokumentasi"
                    folder="about"
                    value={item.gambar_url || ''}
                    onChange={(url) => {
                      const next = [...form.output];
                      next[idx] = { ...next[idx], gambar_url: url };
                      setForm({ ...form, output: next });
                    }}
                    onError={(msg) => setToast({ type: 'error', message: msg })}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
};

export default AboutAdmin;
