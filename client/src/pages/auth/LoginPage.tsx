import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setIsLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 10 }}>

        {/* Brand Header */}
        <header style={{ textAlign: 'center', marginBottom: 24 }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 56, height: 56,
              background: 'var(--primary)',
              borderRadius: 'var(--radius-xl)',
              boxShadow: '0 4px 14px rgba(0,74,198,0.25)',
              marginBottom: 16,
            }}>
              <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 32 }}>layers</span>
            </div>
            <h1 style={{
              fontSize: 30, fontWeight: 600, color: 'var(--primary)',
              letterSpacing: '-0.01em', marginBottom: 6,
            }}>TaskForge</h1>
            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', margin: 0 }}>
              The build-in-public network for developers.
            </p>
          </Link>
        </header>

        {/* Auth Card */}
        <div className="auth-card">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>
              Welcome Back
            </h2>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
              Enter your credentials to access your developer terminal.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} autoComplete="off">
            {/* Email */}
            <div className="input-group">
              <label className="label">Terminal ID (Email)</label>
              <div className="input-wrap active-glow">
                <span className="material-symbols-outlined">alternate_email</span>
                <input
                  className="input"
                  type="email"
                  placeholder="alex.rivers@horizon.os"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="off"
                  id="login-email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label">Security Key (Password)</label>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}
                >
                  Forgot?
                </Link>
              </div>
              <div className="input-wrap active-glow">
                <span className="material-symbols-outlined">lock</span>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="new-password"
                  id="login-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              id="login-submit"
              style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
            >
              {isLoading ? <span className="spinner" /> : 'Initialize Login'}
            </button>
          </form>
        </div>

        {/* Switch to Register */}
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 20 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Sign Up Now
          </Link>
        </p>
      </main>
    </div>
  );
}
