import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', agreeTerms: false });

  // Live validation states
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: 'None', color: 'var(--outline)' });
  const [checks, setChecks] = useState({
    length: false,
    number: false,
    special: false,
  });

  const isEmailValid = form.email ? /^\S+@\S+\.\S+$/.test(form.email) : null;
  const isNameValid = form.name ? form.name.trim().length >= 2 : null;

  useEffect(() => {
    const pwd = form.password;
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
  }, [form.password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (!isEmailValid) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!checks.length || !checks.number || !checks.special) {
      toast.error('Please meet all password requirements');
      return;
    }
    if (!form.agreeTerms) {
      toast.error('Please agree to the Terms of Service');
      return;
    }

    setIsLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created successfully! Please log in.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 10 }}>

        {/* Brand Header */}
        <header style={{ textAlign: 'center', marginBottom: 20 }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 56, height: 56,
              background: 'var(--primary)',
              borderRadius: 'var(--radius-xl)',
              boxShadow: '0 4px 14px rgba(0,74,198,0.25)',
              marginBottom: 12,
            }}>
              <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 32 }}>layers</span>
            </div>
            <h1 style={{ fontSize: 30, fontWeight: 600, color: 'var(--primary)', letterSpacing: '-0.01em', marginBottom: 4 }}>
              TaskForge
            </h1>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0 }}>
              Join the developer network. Build in public.
            </p>
          </Link>
        </header>

        {/* Auth Card */}
        <div className="auth-card" style={{ maxWidth: 'none' }}>
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 2 }}>
              Create Identity
            </h2>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
              Fill in your credentials to join our community workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Full Name */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label">Full Name</label>
                {isNameValid !== null && (
                  <span style={{ fontSize: 11, color: isNameValid ? '#15803d' : 'var(--error)', fontWeight: 500 }}>
                    {isNameValid ? 'Looks good!' : 'Too short'}
                  </span>
                )}
              </div>
              <div className="input-wrap active-glow" style={{
                borderColor: isNameValid === null ? '' : isNameValid ? 'rgba(21, 128, 61, 0.4)' : 'rgba(186, 26, 26, 0.4)'
              }}>
                <span className="material-symbols-outlined">person</span>
                <input
                  className="input"
                  type="text"
                  placeholder="Alex Chen"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  autoComplete="name"
                  id="register-name"
                />
              </div>
            </div>

            {/* Email */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label">Email Address</label>
                {isEmailValid !== null && (
                  <span style={{ fontSize: 11, color: isEmailValid ? '#15803d' : 'var(--error)', fontWeight: 500 }}>
                    {isEmailValid ? 'Valid email format' : 'Invalid email'}
                  </span>
                )}
              </div>
              <div className="input-wrap active-glow" style={{
                borderColor: isEmailValid === null ? '' : isEmailValid ? 'rgba(21, 128, 61, 0.4)' : 'rgba(186, 26, 26, 0.4)'
              }}>
                <span className="material-symbols-outlined">alternate_email</span>
                <input
                  className="input"
                  type="email"
                  placeholder="alex.chen@taskforge.dev"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                  id="register-email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="label">Password</label>
                {form.password && (
                  <span style={{ fontSize: 11, color: passwordStrength.color, fontWeight: 600 }}>
                    {passwordStrength.label}
                  </span>
                )}
              </div>
              <div className="input-wrap active-glow">
                <span className="material-symbols-outlined">lock</span>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create secure key"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="new-password"
                  id="register-password"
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
              {form.password && (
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

            {/* Terms */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, paddingLeft: 2, marginTop: 2 }}>
              <input
                type="checkbox"
                id="register-terms"
                checked={form.agreeTerms}
                onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })}
                style={{
                  marginTop: 3, width: 15, height: 15, flexShrink: 0,
                  accentColor: 'var(--primary)', cursor: 'pointer',
                }}
              />
              <label htmlFor="register-terms" style={{ fontSize: 12, color: 'var(--on-surface-variant)', lineHeight: 1.4, cursor: 'pointer' }}>
                I agree to the{' '}
                <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Terms of Service</a>
                {' '}and{' '}
                <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Privacy Policy</a>.
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              id="register-submit"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14, marginTop: 4 }}
            >
              {isLoading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>
        </div>

        {/* Switch to Login */}
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 16 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Sign In Instead
          </Link>
        </p>
      </main>
    </div>
  );
}
