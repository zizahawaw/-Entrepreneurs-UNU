import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Eye, EyeOff, Lock, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import '../../styles/admin.css';

const Login = () => {
  const { isAuthenticated, login, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password, remember);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error?.message || 'Gagal masuk. Pastikan server backend aktif dan kredensial benar.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(145deg, #eff7f3 0%, #ffffff 55%, #e6f4ee 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        fontFamily: 'Montserrat, sans-serif'
      }}
    >
      <div
        className="ec-admin-card"
        style={{
          width: '100%',
          maxWidth: 430,
          padding: '38px 34px',
          boxShadow: '0 20px 50px rgba(4, 62, 46, 0.08)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <img src="/logo-ec.png" alt="Entrepreneurs Club" style={{ width: 62, height: 62, objectFit: 'contain', marginBottom: 14 }} />
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#059669', marginBottom: 6 }}>
            EC ADMIN PANEL
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#043e2e', marginBottom: 6 }}>
            Welcome Back
          </h1>
          <p style={{ fontSize: 13.5, color: '#5c756c', lineHeight: 1.5 }}>
            Masuk untuk mengelola konten website resmi Entrepreneurs Club UNU Yogyakarta.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid rgba(220, 38, 38, 0.25)',
              color: '#b91c1c',
              padding: '10px 14px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 18
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="ec-admin-field">
            <label className="ec-admin-label">Username / Email Admin</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#6b857c" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="ec-admin-input"
                style={{ paddingLeft: 38 }}
                placeholder="admin atau email admin"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="ec-admin-field">
            <label className="ec-admin-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#6b857c" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                className="ec-admin-input"
                style={{ paddingLeft: 38, paddingRight: 40 }}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#6b857c',
                  cursor: 'pointer',
                  padding: 4
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#3a5249', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ accentColor: '#059669' }}
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="ec-admin-btn ec-admin-btn-primary"
            style={{ width: '100%', padding: '12px 18px', fontSize: 14 }}
          >
            <span>{submitting ? 'Memverifikasi...' : 'Sign In'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: 18, paddingTop: 18, borderTop: '1px solid rgba(5,150,105,0.12)', textAlign: 'center' }}>
          <button
            type="button"
            onClick={async () => {
              await enterDemoMode();
              navigate('/admin/dashboard', { replace: true });
            }}
            className="ec-admin-btn ec-admin-btn-secondary"
            style={{ width: '100%', padding: '10px 16px', fontSize: 13 }}
          >
            Masuk Mode Preview (Data Dummy Frontend)
          </button>
          <p style={{ fontSize: 11.5, color: '#6b857c', marginTop: 8, lineHeight: 1.5, marginBottom: 0 }}>
            Gunakan mode ini jika server backend belum dijalankan. Perubahan hanya tersimpan sementara di browser.
          </p>
        </div>
      </div>

      <Link
        to="/"
        style={{
          marginTop: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          fontWeight: 600,
          color: '#043e2e',
          textDecoration: 'none'
        }}
      >
        <ArrowLeft size={14} />
        <span>Kembali ke Website Publik</span>
      </Link>
    </div>
  );
};

export default Login;
