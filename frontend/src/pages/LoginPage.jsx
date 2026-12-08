import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const validateForm = () => {
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (mode === 'register') {
      if (!name.trim()) {
        return 'Full name is required.';
      }
      if (!/^\d{10}$/.test(phone.trim())) {
        return 'Phone number must be exactly 10 digits.';
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password, phone: phone.trim() };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed. Please try again.');
        return;
      }

      if (mode === 'register') {
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
        return;
      }

      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/book', { replace: true });
    } catch {
      setError('Unable to reach MediSlot server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split">
      <section className="login-brand-panel">
        <div>
          <div className="brand">
            <div className="brand-icon">M</div>
            <div>
              <span className="brand-name">MediSlot</span>
              <span className="brand-tag">Smart Clinic Management</span>
            </div>
          </div>

          <h1 className="login-brand-title">Your Health. Your Time. Your Appointment.</h1>
          <p className="login-brand-desc">
            Book verified multi-speciality clinic consultations, prevent double-booked
            time slots, and track visit statuses in real time.
          </p>
        </div>

        <div className="login-illustration" aria-hidden="true">
          <svg
            viewBox="0 0 420 210"
            width="100%"
            height="190"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="12" y="16" width="396" height="178" rx="14" fill="#0F172A" stroke="#334155" />
            <rect x="34" y="42" width="150" height="126" rx="10" fill="#1E293B" />
            <circle cx="72" cy="82" r="18" fill="#2563EB" />
            <path d="M72 73V91M63 82H81" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <rect x="50" y="114" width="116" height="10" rx="5" fill="#475569" />
            <rect x="50" y="134" width="84" height="10" rx="5" fill="#334155" />
            <rect x="206" y="42" width="178" height="36" rx="8" fill="#1E293B" stroke="#2563EB" />
            <circle cx="228" cy="60" r="7" fill="#16A34A" />
            <rect x="246" y="55" width="112" height="10" rx="5" fill="#E2E8F0" />
            <rect x="206" y="90" width="178" height="36" rx="8" fill="#1E293B" />
            <circle cx="228" cy="108" r="7" fill="#0D9488" />
            <rect x="246" y="103" width="96" height="10" rx="5" fill="#94A3B8" />
            <rect x="206" y="138" width="178" height="30" rx="8" fill="#2563EB" />
            <rect x="255" y="149" width="80" height="8" rx="4" fill="#FFFFFF" />
          </svg>
        </div>

        <div className="login-highlights">
          <div className="highlight-item">
            <strong>Zero Conflicts</strong>
            Slot reservation prevents duplicate bookings
          </div>
          <div className="highlight-item">
            <strong>20% Video Savings</strong>
            Instant fee calculation for tele-consultations
          </div>
          <div className="highlight-item">
            <strong>Live Queue</strong>
            Real-time status tracking from check-in to completion
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem' }}>
              {mode === 'login' ? 'Sign in to MediSlot' : 'Create Patient Account'}
            </h2>
            <p style={{ color: 'var(--secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              {mode === 'login'
                ? 'Access your clinic dashboard and appointments'
                : 'Register as a new patient to start booking appointments'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" role="status">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Ankit Lakhatariya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Phone Number (10 digits)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-control"
                    placeholder="e.g., 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={10}
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '4.2rem' }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              style={{ marginTop: '0.5rem', padding: '0.75rem' }}
            >
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Patient Account'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
