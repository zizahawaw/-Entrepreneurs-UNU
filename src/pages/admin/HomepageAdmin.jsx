import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { Toast, ImageField, Modal } from '../../components/admin/AdminUI';
import { Save, ArrowUp, ArrowDown, Trash2, Plus, Eye } from 'lucide-react';

const HomepageAdmin = () => {
  const { refreshContent } = useContent();
  const [homepage, setHomepage] = useState(null);
  const [events, setEvents] = useState([]);
  const [selectedEventToAdd, setSelectedEventToAdd] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    Promise.all([adminApi.getHomepage(), adminApi.getEvents()]).then(([hp, evts]) => {
      setHomepage(hp);
      setEvents(evts || []);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await adminApi.saveHomepage(homepage);
      setHomepage(saved);
      await refreshContent();
      setToast({ type: 'success', message: 'Pengaturan Homepage & Hero Showcase berhasil disimpan!' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menyimpan pengaturan Homepage.' });
    } finally {
      setSaving(false);
    }
  };

  if (!homepage) return <div className="ec-admin-card">Memuat pengaturan Homepage...</div>;

  const showcase = homepage.heroShowcase || [];

  const addEventToShowcase = () => {
    if (!selectedEventToAdd) return;
    if (showcase.length >= 4) {
      setToast({ type: 'error', message: 'Maksimal 4 event dapat ditampilkan di Hero Showcase.' });
      return;
    }
    if (showcase.some((s) => s.eventId === selectedEventToAdd)) {
      setToast({ type: 'error', message: 'Event tersebut sudah ada di Hero Showcase.' });
      return;
    }
    const evt = events.find((e) => e.id === selectedEventToAdd);
    setHomepage({
      ...homepage,
      heroShowcase: [
        ...showcase,
        { eventId: selectedEventToAdd, order: showcase.length + 1, customImage: evt?.poster || '' }
      ]
    });
    setSelectedEventToAdd('');
  };

  const moveShowcase = (idx, dir) => {
    const next = [...showcase];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    const reordered = next.map((item, i) => ({ ...item, order: i + 1 }));
    setHomepage({ ...homepage, heroShowcase: reordered });
  };

  const removeFromShowcase = (eventId) => {
    const next = showcase.filter((s) => s.eventId !== eventId).map((item, i) => ({ ...item, order: i + 1 }));
    setHomepage({ ...homepage, heroShowcase: next });
  };

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">Homepage Management</h1>
          <p className="ec-admin-page-desc">Atur konten Hero, maksimal 4 Hero Event Showcase, statistik, dan visibilitas 14 section Home.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={() => setPreviewOpen(true)}>
            <Eye size={15} />
            <span>Preview</span>
          </button>
          <button type="button" className="ec-admin-btn ec-admin-btn-primary" disabled={saving} onClick={handleSave}>
            <Save size={15} />
            <span>{saving ? 'Menyimpan...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 1. HERO CONTENT */}
      <div className="ec-admin-card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>1. Hero Content</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Eyebrow</label>
            <input
              type="text"
              className="ec-admin-input"
              value={homepage.hero?.eyebrow || ''}
              onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, eyebrow: e.target.value } })}
            />
          </div>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Headline (English)</label>
            <input
              type="text"
              className="ec-admin-input"
              value={homepage.hero?.headlineEn || ''}
              onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, headlineEn: e.target.value } })}
            />
          </div>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Headline (Indonesia)</label>
            <input
              type="text"
              className="ec-admin-input"
              value={homepage.hero?.headlineId || ''}
              onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, headlineId: e.target.value } })}
            />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className="ec-admin-field" style={{ marginBottom: 0 }}>
            <label className="ec-admin-label">Description (English)</label>
            <textarea
              className="ec-admin-textarea"
              value={homepage.hero?.descriptionEn || ''}
              onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, descriptionEn: e.target.value } })}
            />
          </div>
          <div className="ec-admin-field" style={{ marginBottom: 0 }}>
            <label className="ec-admin-label">Description (Indonesia)</label>
            <textarea
              className="ec-admin-textarea"
              value={homepage.hero?.descriptionId || ''}
              onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, descriptionId: e.target.value } })}
            />
          </div>
        </div>
      </div>

      {/* 2. HERO EVENT SHOWCASE (MAX 4) */}
      <div className="ec-admin-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>
              2. Hero Event Showcase ({showcase.length}/4 Kartu)
            </h2>
            <p style={{ fontSize: 12.5, color: '#5c756c', margin: '4px 0 0' }}>
              Pilih maksimal 4 event dari daftar event yang sudah ada untuk tampil di sisi kanan Hero website publik.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="ec-admin-select"
              style={{ width: 240 }}
              value={selectedEventToAdd}
              onChange={(e) => setSelectedEventToAdd(e.target.value)}
            >
              <option value="">-- Pilih Event --</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.status})
                </option>
              ))}
            </select>
            <button type="button" className="ec-admin-btn ec-admin-btn-primary" onClick={addEventToShowcase} disabled={showcase.length >= 4}>
              <Plus size={15} />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {showcase.map((slot, idx) => {
            const evt = events.find((e) => e.id === slot.eventId);
            return (
              <div key={slot.eventId} style={{ padding: 16, borderRadius: 12, border: '1px solid rgba(5,150,105,0.16)', background: '#fafdfc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#059669' }}>
                    Kartu #{idx + 1} • {evt?.status || 'Event'}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => moveShowcase(idx, -1)} disabled={idx === 0}>
                      <ArrowUp size={13} />
                    </button>
                    <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => moveShowcase(idx, 1)} disabled={idx === showcase.length - 1}>
                      <ArrowDown size={13} />
                    </button>
                    <button type="button" className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm" onClick={() => removeFromShowcase(slot.eventId)} title="Hapus dari showcase (event tetap ada)">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#043e2e', marginBottom: 10 }}>
                  {evt ? evt.name : slot.eventId}
                </div>
                <ImageField
                  label="Foto Showcase"
                  folder="event"
                  value={slot.customImage || evt?.poster || ''}
                  onChange={(url) => {
                    const next = [...showcase];
                    next[idx] = { ...next[idx], customImage: url };
                    setHomepage({ ...homepage, heroShowcase: next });
                  }}
                  onError={(msg) => setToast({ type: 'error', message: msg })}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. STATISTICS */}
      <div className="ec-admin-card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>3. EC Statistics Strip</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {(homepage.stats || []).map((st, idx) => (
            <div key={st.id || idx} style={{ padding: 12, borderRadius: 10, background: '#f8fbf9', border: '1px solid rgba(5,150,105,0.1)' }}>
              <div className="ec-admin-field">
                <label className="ec-admin-label">Nilai</label>
                <input
                  type="text"
                  className="ec-admin-input"
                  value={st.value}
                  onChange={(e) => {
                    const next = [...homepage.stats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setHomepage({ ...homepage, stats: next });
                  }}
                />
              </div>
              <div className="ec-admin-field" style={{ marginBottom: 0 }}>
                <label className="ec-admin-label">Label (ID)</label>
                <input
                  type="text"
                  className="ec-admin-input"
                  value={st.labelId}
                  onChange={(e) => {
                    const next = [...homepage.stats];
                    next[idx] = { ...next[idx], labelId: e.target.value };
                    setHomepage({ ...homepage, stats: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. ALL 14 HOME SECTIONS */}
      <div className="ec-admin-card">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>4. Konfigurasi 14 Section Halaman Home</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {(homepage.sections || []).map((sec, idx) => (
            <div key={sec.key} style={{ padding: 14, borderRadius: 12, border: '1px solid rgba(5,150,105,0.12)', display: 'grid', gridTemplateColumns: 'minmax(180px, 240px) 1fr auto', gap: 14, alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#043e2e' }}>{sec.name}</div>
                <div style={{ fontSize: 11.5, color: '#6b857c' }}>Key: {sec.key}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                <input
                  type="text"
                  className="ec-admin-input"
                  placeholder="Heading section"
                  value={sec.heading || ''}
                  onChange={(e) => {
                    const next = [...homepage.sections];
                    next[idx] = { ...next[idx], heading: e.target.value };
                    setHomepage({ ...homepage, sections: next });
                  }}
                />
                <input
                  type="text"
                  className="ec-admin-input"
                  placeholder="Deskripsi singkat"
                  value={sec.description || ''}
                  onChange={(e) => {
                    const next = [...homepage.sections];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setHomepage({ ...homepage, sections: next });
                  }}
                />
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700, color: sec.enabled ? '#059669' : '#6b857c', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(sec.enabled)}
                  onChange={(e) => {
                    const next = [...homepage.sections];
                    next[idx] = { ...next[idx], enabled: e.target.checked };
                    setHomepage({ ...homepage, sections: next });
                  }}
                  style={{ accentColor: '#059669' }}
                />
                <span>{sec.enabled ? 'Aktif' : 'Nonaktif'}</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      <Modal open={previewOpen} title="Preview Hero & Showcase" onClose={() => setPreviewOpen(false)} large>
        <div style={{ padding: 16, borderRadius: 12, background: '#f4f8f6' }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#059669', letterSpacing: '0.12em', marginBottom: 8 }}>{homepage.hero?.eyebrow}</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#043e2e', marginBottom: 8 }}>{homepage.hero?.headlineEn}</h2>
          <p style={{ fontSize: 14, color: '#3a5249', marginBottom: 16 }}>{homepage.hero?.descriptionEn}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            {showcase.map((s) => {
              const evt = events.find((e) => e.id === s.eventId);
              return (
                <div key={s.eventId} style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
                  <img src={s.customImage || evt?.poster} alt={evt?.name} style={{ width: '100%', height: 100, objectFit: 'cover' }} />
                  <div style={{ padding: 10 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#043e2e' }}>{evt?.name}</div>
                    <div style={{ fontSize: 11, color: '#6b857c' }}>{evt?.status}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default HomepageAdmin;
