import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { forgot, hero } from '../assets/assetindex'
import FormField from '../components/common/FormField'
import { BASE_URL } from '../api/auth'

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setError('This reset link is invalid. Please request a new one.');
      setStatus('error');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setStatus('error');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError('');

    try {
      const response = await fetch(`${BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Something went wrong. Please try again.');
      }

      nav('/', {
        state: { message: 'Your password has been reset. You can now log in.' },
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ position: 'relative' }}>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${hero})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.25,
          zIndex: 0,
        }}
      />

      <div className="panel" style={{ position: 'relative', zIndex: 1, maxWidth: '420px', width: '100%' }}>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

          <img
            src={forgot}
            alt="Reset Password"
            style={{ width: '96px', height: '96px', objectFit: 'contain', marginBottom: 'var(--space-2)' }}
          />

          <h1
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 'var(--font-weight-bold)',
              color: 'var(--color-primary)',
              margin: 0,
            }}
          >
            Reset your password
          </h1>

          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-muted)',
              margin: 'var(--space-2) 0 var(--space-4)',
            }}
          >
            Choose a new password for your account
          </p>

          <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div className="form-field" style={{ textAlign: 'left' }}>
              <FormField
                label="New Password"
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="form-field" style={{ textAlign: 'left' }}>
              <FormField
                label="Confirm Password"
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <p className="field-error" style={{ margin: 0 }}>
                {error}
              </p>
            )}

            <button
              className="submit-btn"
              type="submit"
              disabled={status === 'loading'}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {status === 'loading' ? 'Resetting…' : 'Reset password'}
            </button>

            <Link to="/" className="back-link" style={{ position: 'static', transform: 'none', justifyContent: 'center' }}>
              ← Back to login
            </Link>
          </form>

        </div>
      </div>
    </div>
  )
}
