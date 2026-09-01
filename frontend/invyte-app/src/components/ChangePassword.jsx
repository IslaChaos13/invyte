import { useState } from 'react';

const BASE_URL = 'http://localhost:8000/api';

export default function ChangePassword({ user, onPasswordChanged, onClose }) {
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return;

    if (form.new_password !== form.confirm_password) {
      setError('New password and confirmation do not match.');
      return;
    }
    if (form.new_password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    setStatus('submitting');
    setError(null);

    try {
      const response = await fetch(`${BASE_URL}/users/password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          current_password: form.current_password,
          new_password: form.new_password,
        }),
      });

      if (!response.ok) {
        throw new Error(`Password update failed (${response.status})`);
      }

      setForm({ current_password: '', new_password: '', confirm_password: '' });
      onPasswordChanged?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus('idle');
    }
  }

  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg text-center text-secondary">Change Password</h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label htmlFor="current_password" className="label">
            <span className="label-text text-sm text-secondary-content">Current Password</span>
          </label>
          <input
            id="current_password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            value={form.current_password}
            onChange={handleChange}
            className="input input-bordered w-full text-center"
            placeholder="Current password"
            required
          />

          <label htmlFor="new_password" className="label">
            <span className="label-text text-sm text-secondary-content">New Password</span>
          </label>
          <input
            id="new_password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            value={form.new_password}
            onChange={handleChange}
            className="input input-bordered w-full text-center"
            placeholder="New password"
            required
            minLength={8}
          />

          <label htmlFor="confirm_password" className="label">
            <span className="label-text text-sm text-secondary-content">Confirm New Password</span>
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            value={form.confirm_password}
            onChange={handleChange}
            className="input input-bordered w-full text-center"
            placeholder="Confirm new password"
            required
            minLength={8}
          />

          {error && <p className="text-error text-sm">{error}</p>}

          <div className="modal-action">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


