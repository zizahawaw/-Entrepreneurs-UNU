import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useContent } from '../../context/ContentContext';
import { ImageField, Toast } from '../../components/admin/AdminUI';
import { Save, Lock } from 'lucide-react';

const Settings = () => {
  const { user, refreshUser } = useAuth();
  const { refreshContent } = useContent();
  const [settings, setSettings] = useState(null);
  const [profile, setProfile] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || ''
  }));
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    adminApi.getSettings().then((s) => setSettings(s)).catch(() => {});
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await adminApi.saveSettings(settings);
      setSettings(saved);
      await refreshContent();
      setToast({ type: 'success', message: 'Pengaturan website & SEO berhasil disimpan!' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menyimpan pengaturan.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateProfile(profile);
      await refreshUser();
      setToast({ type: 'success', message: 'Profil admin diperbarui.' });
    } catch {
      setToast({ type: 'error', message: 'Gagal memperbarui profil.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      setToast({ type: 'error', message: 'Password baru minimal 8 karakter.' });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setToast({ type: 'error', message: 'Konfirmasi password tidak cocok.' });
      return;
    }
    setSaving(true);
    try {
      await adminApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setToast({ type: 'success', message: 'Password admin berhasil diubah.' });
    } catch (err) {
      setToast({ type: 'error', message: err?.response?.data?.error?.message || 'Gagal mengubah password.' });
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="ec-admin-card">Memuat pengaturan...</div>;

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">Settings</h1>
          <p className="ec-admin-page-desc">Kelola informasi umum organisasi, bahasa default, SEO, dan profil keamanan admin.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
        {/* General & SEO Settings */}
        <form onSubmit={handleSaveSettings} className="ec-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', margin: 0 }}>General, Language & SEO Settings</h2>
            <button type="submit" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              <Save size={15} />
              <span>Simpan Pengaturan</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Organization Name</label>
              <input type="text" className="ec-admin-input" value={settings.organizationName || ''} onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Website Name</label>
              <input type="text" className="ec-admin-input" value={settings.websiteName || ''} onChange={(e) => setSettings({ ...settings, websiteName: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Contact Email</label>
              <input type="email" className="ec-admin-input" value={settings.contactEmail || ''} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">WhatsApp</label>
              <input type="text" className="ec-admin-input" value={settings.whatsapp || ''} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Instagram URL</label>
              <input type="text" className="ec-admin-input" value={settings.instagram || ''} onChange={(e) => setSettings({ ...settings, instagram: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">YouTube URL</label>
              <input type="text" className="ec-admin-input" value={settings.youtube || ''} onChange={(e) => setSettings({ ...settings, youtube: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">TikTok URL</label>
              <input type="text" className="ec-admin-input" value={settings.tiktok || ''} onChange={(e) => setSettings({ ...settings, tiktok: e.target.value })} />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Bahasa Default</label>
              <select className="ec-admin-select" value={settings.defaultLanguage || 'id'} onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}>
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Website Description</label>
            <textarea className="ec-admin-textarea" value={settings.websiteDescription || ''} onChange={(e) => setSettings({ ...settings, websiteDescription: e.target.value })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <ImageField label="Logo Website" folder="about" value={settings.logo} onChange={(url) => setSettings({ ...settings, logo: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />
            <ImageField label="Favicon" folder="about" value={settings.favicon} onChange={(url) => setSettings({ ...settings, favicon: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="ec-admin-field" style={{ marginBottom: 0 }}>
              <label className="ec-admin-label">SEO Title</label>
              <input type="text" className="ec-admin-input" value={settings.seoTitle || ''} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} />
            </div>
            <div className="ec-admin-field" style={{ marginBottom: 0 }}>
              <label className="ec-admin-label">Meta Description</label>
              <input type="text" className="ec-admin-input" value={settings.metaDescription || ''} onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })} />
            </div>
          </div>
        </form>

        {/* Admin Profile & Password */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          <form onSubmit={handleSaveProfile} className="ec-admin-card">
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Admin Profile</h2>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Nama Admin</label>
              <input type="text" className="ec-admin-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Email Admin</label>
              <input type="email" className="ec-admin-input" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
            </div>
            <ImageField label="Foto Profil" value={profile.avatar} onChange={(url) => setProfile({ ...profile, avatar: url })} onError={(msg) => setToast({ type: 'error', message: msg })} />
            <button type="submit" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              <Save size={15} />
              <span>Simpan Profil</span>
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="ec-admin-card">
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#043e2e', marginBottom: 16 }}>Ubah Password</h2>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Password Saat Ini</label>
              <input type="password" className="ec-admin-input" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Password Baru (min. 8 karakter)</label>
              <input type="password" className="ec-admin-input" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required />
            </div>
            <div className="ec-admin-field">
              <label className="ec-admin-label">Konfirmasi Password Baru</label>
              <input type="password" className="ec-admin-input" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} required />
            </div>
            <button type="submit" className="ec-admin-btn ec-admin-btn-primary" disabled={saving}>
              <Lock size={15} />
              <span>Perbarui Password</span>
            </button>
          </form>
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Settings;
