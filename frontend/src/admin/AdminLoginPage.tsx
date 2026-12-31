import { MediaImage } from '../components/MediaImage';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<'request' | 'verify'>('request');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [resetCode, setResetCode] = useState<string[]>(Array(6).fill(''));
  const [newPassword, setNewPassword] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [error, setError] = useState<string | null>(
    new URLSearchParams(window.location.search).has('expired') ? 'Your session expired. Sign in again to continue.' : null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
    apiFetch('/api/auth/csrf').catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch('/api/auth/csrf');
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      navigate('/workspace/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryLoading(true);
    setRecoveryError(null);
    setRecoveryMessage(null);
    try {
      const result = await apiFetch<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: recoveryEmail }),
      });
      setRecoveryMessage(result.message);
      setRecoveryStep('verify');
    } catch (err: any) {
      setRecoveryError(err.message || 'We could not start password recovery.');
    } finally {
      setRecoveryLoading(false);
    }
  };

  const completeReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryLoading(true);
    setRecoveryError(null);
    try {
      const result = await apiFetch<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: recoveryEmail, code: resetCode.join(''), newPassword }),
      });
      setRecoveryMessage(result.message);
      setRecoveryOpen(false);
      setRecoveryStep('request');
      setResetCode(Array(6).fill(''));
      setNewPassword('');
    } catch (err: any) {
      setRecoveryError(err.message || 'The reset code could not be accepted.');
    } finally {
      setRecoveryLoading(false);
    }
  };

  const updateCode = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...resetCode];
    next[index] = digit;
    setResetCode(next);
    if (digit && index < 5) codeRefs.current[index + 1]?.focus();
  };

  return (
    <div className="admin-login min-vh-100 d-flex align-items-center justify-content-center px-3" style={{ background: '#041F3E' }}>
      <div className="card shadow-lg border-0" style={{ maxWidth: 420, width: '100%' }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <MediaImage loading="eager" src="/api/public/media/seed/logo-dark.png" alt="CO-TRONICS" style={{ height: 54 }} />
            <h1 className="h4 mt-3 mb-1" style={{ color: '#041F3E' }}>Admin Portal</h1>
            <p className="text-muted small mb-0">Authorized CO-TRONICS Administrators Only</p>
          </div>
          {!recoveryOpen ? <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="login-email" className="form-label fw-semibold">Email</label>
              <input
                id="login-email" autoComplete="username" type="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your work email"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="form-label fw-semibold">Password</label>
              <div className="input-group">
                <input
                  id="login-password" autoComplete="current-password" type={showPassword ? 'text' : 'password'}
                  required
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                </button>
              </div>
            </div>
            {error && <div className="alert alert-danger py-2 mb-0 small">{error}</div>}
            <button type="submit" disabled={loading} className="btn text-white fw-bold py-2" style={{ background: '#AB1F23' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <button type="button" className="btn btn-link btn-sm text-decoration-none" onClick={() => { setRecoveryOpen(true); setError(null); setRecoveryMessage(null); setRecoveryError(null); }}>
              Forgot password?
            </button>
          </form> : (
            <form onSubmit={recoveryStep === 'request' ? requestReset : completeReset} className="d-flex flex-column gap-3">
              <div>
                <h2 className="h5 mb-2" style={{ color: '#041F3E' }}>Recover admin access</h2>
                <p className="text-muted small mb-0">{recoveryStep === 'request' ? 'We will send a one-time code to your admin email.' : 'Enter the six-digit code from your email and choose a new password.'}</p>
              </div>
              <div>
                <label htmlFor="recovery-email" className="form-label fw-semibold">Admin email</label>
                <input id="recovery-email" type="email" required className="form-control" value={recoveryEmail} onChange={(e) => setRecoveryEmail(e.target.value)} />
              </div>
              {recoveryStep === 'verify' && <>
                <div>
                  <label className="form-label fw-semibold">Reset code</label>
                  <div className="reset-digits d-flex gap-2" aria-label="Six digit reset code">
                    {resetCode.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => { codeRefs.current[index] = element; }}
                        aria-label={`Digit ${index + 1}`}
                        inputMode="numeric"
                        maxLength={1}
                        required
                        className="form-control text-center fw-bold fs-5"
                        value={digit}
                        onChange={(e) => updateCode(index, e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Backspace' && !digit && index > 0) codeRefs.current[index - 1]?.focus(); }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="recovery-password" className="form-label fw-semibold">New password</label>
                  <input id="recovery-password" autoComplete="new-password" type="password" required minLength={8} className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
              </>}
              {recoveryMessage && <div className="alert alert-success py-2 mb-0 small">{recoveryMessage}</div>}
              {recoveryError && <div className="alert alert-danger py-2 mb-0 small">{recoveryError}</div>}
              <button type="submit" disabled={recoveryLoading} className="btn text-white fw-bold py-2" style={{ background: '#AB1F23' }}>
                {recoveryLoading ? 'Please wait...' : recoveryStep === 'request' ? 'Send reset code' : 'Reset password'}
              </button>
              <button type="button" className="btn btn-link btn-sm text-decoration-none" onClick={() => { setRecoveryOpen(false); setRecoveryStep('request'); setRecoveryError(null); }}>
                Back to sign in
              </button>
            </form>
          )}
          {recoveryMessage && !recoveryOpen && <div className="alert alert-success py-2 mt-3 mb-0 small">{recoveryMessage}</div>}
        </div>
      </div>
    </div>
  );
};
