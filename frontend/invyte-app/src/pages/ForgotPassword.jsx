import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { forgot, hero } from '../assets/assetindex'
import FormField from '../components/common/FormField'
import { BASE_URL } from '../api/auth'

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter your email address');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError('');

    try {
      const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!response.ok && response.status >= 500) {
        throw new Error('Something went wrong. Please try again.');
      }

      setStatus('sent');
      nav('/', {
        state: {
          message: `If an account exists for ${email}, we've sent a link to reset your password. It expires in 30 minutes. Don't forget to check your junk or spam folder.`,
        },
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
            alt="Forgot Password"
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
            Forgot your password?
          </h1>

          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-muted)',
              margin: 'var(--space-2) 0 var(--space-4)',
            }}
          >
            Enter your email and we'll send you a reset link
          </p>

          <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div className="form-field" style={{ textAlign: 'left' }}>
              <FormField
                label="Email Address"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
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
              {status === 'loading' ? 'Sending…' : 'Send reset link'}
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