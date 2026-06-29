import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Reset link sent if account exists!');
      setSubmitted(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 10 }}>

        {/* Brand Header */}
        <header style={{ textAlign: 'center', marginBottom: 24 }}>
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
          <h1 style={{ fontSize: 30, fontWeight: 600, color: 'var(--primary)', letterSpacing: '-0.01em', marginBottom: 6 }}>
            TaskForge
          </h1>
          <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
            Reset your security key credentials.
          </p>
        </header>

        {/* Auth Card */}
        <div className="auth-card">
          {!submitted ? (
            <>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>
                  Recover Key
                </h2>
                <p style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
                  Enter your email address and we will transmit a password reset link to your terminal inbox.
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Email */}
                <div className="input-group">
                  <label className="label">Terminal ID (Email)</label>
                  <div className="input-wrap active-glow">
                    <span className="material-symbols-outlined">alternate_email</span>
                    <input
                      className="input"
                      type="email"
                      placeholder="alex.rivers@horizon.os"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      id="forgot-email"
                    />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                  id="forgot-submit"
                  style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
                >
                  {isLoading ? <span className="spinner" /> : 'Transmit Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <span className="material-symbols-outlined" style={{ color: '#15803d', fontSize: 48, marginBottom: 12 }}>
                check_circle
              </span>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>
                Transmission Sent
              </h2>
              <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: 1.5, marginBottom: 16 }}>
                If an account with <strong>{email}</strong> exists, a password reset link has been dispatched. Please inspect your inbox (and spam folders).
              </p>
            </div>
          )}
        </div>

        {/* Back to Login */}
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 20 }}>
          Remember your credentials?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Back to Sign In
          </Link>
        </p>
      </main>
    </div>
  );
}
