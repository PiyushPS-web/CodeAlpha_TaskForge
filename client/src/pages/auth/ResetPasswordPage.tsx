import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Live validation states
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: 'None', color: 'var(--outline)' });
  const [checks, setChecks] = useState({
    length: false,
    number: false,
    special: false,
  });

  useEffect(() => {
    const pwd = password;
    const hasLength = pwd.length >= 8;
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);

    setChecks({
      length: hasLength,
      number: hasNumber,
      special: hasSpecial,
    });

    let score = 0;
    if (pwd.length > 0) {
      if (hasLength) score++;
      if (hasNumber) score++;
      if (hasSpecial) score++;
    }

    let label = 'None';
    let color = 'var(--outline)';
    if (pwd.length > 0) {
      if (score === 1) {
        label = 'Weak';
        color = 'var(--error)';
      } else if (score === 2) {
        label = 'Medium';
        color = '#b45309'; // amber
      } else if (score === 3) {
        label = 'Strong';
        color = '#15803d'; // green
      }
    }

    setPasswordStrength({ score, label, color });
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Reset token is missing from the URL.');
      return;
    }
    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!checks.length || !checks.number || !checks.special) {
      toast.error('Please meet all password requirements.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success('Security key updated successfully! Please log in.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 10 }}>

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
            Establish a new security key.
          </p>
        </header>

        {/* Auth Card */}
        <div className="auth-card">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>
              Reset Password
            </h2>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
              Choose a strong, unique password for your developer profile.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* New Password */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label">New Security Key (Password)</label>
                {password && (
                  <span style={{ fontSize: 11, color: passwordStrength.color, fontWeight: 600 }}>
                    {passwordStrength.label}
                  </span>
                )}
              </div>
              <div className="input-wrap active-glow">
                <span className="material-symbols-outlined">lock_open</span>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  id="reset-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>

              {/* Password Strength Meter */}
              {password && (
                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                  {[1, 2, 3].map((level) => (
                    <div
                      key={level}
                      style={{
                        flex: 1,
                        height: 4,
                        borderRadius: 2,
                        background: level <= passwordStrength.score ? passwordStrength.color : 'rgba(115, 118, 134, 0.15)',
                        transition: 'background 0.3s ease',
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Password Criteria Checklist */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                marginTop: 8,
                padding: '8px 10px',
                borderRadius: 'var(--radius)',
                background: 'var(--surface-container-lowest)',
                border: '1px solid rgba(115, 118, 134, 0.1)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: checks.length ? '#15803d' : 'var(--outline)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                    {checks.length ? 'check_circle' : 'cancel'}
                  </span>
                  At least 8 characters
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: checks.number ? '#15803d' : 'var(--outline)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                    {checks.number ? 'check_circle' : 'cancel'}
                  </span>
                  At least one number (0-9)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: checks.special ? '#15803d' : 'var(--outline)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                    {checks.special ? 'check_circle' : 'cancel'}
                  </span>
                  At least one special character (!@#$%^&*)
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="input-group">
              <label className="label">Confirm Security Key</label>
              <div className="input-wrap active-glow">
                <span className="material-symbols-outlined">lock</span>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  id="reset-password-confirm"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              id="reset-submit"
              style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
            >
              {isLoading ? <span className="spinner" /> : 'Set New Security Key'}
            </button>
          </form>
        </div>

        {/* Back to Login Link */}
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 20 }}>
          Cancel and{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Go Back
          </Link>
        </p>
      </main>
    </div>
  );
}
