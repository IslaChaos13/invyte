import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = 'http://localhost:8000/api';

export default function ChangePassword({ user, onPasswordChanged, onClose }) {
  const { user: currentUser } = useAuth();
  const isSelf = currentUser?.id === user?.id;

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
    if (!user?.id) return;

    if (isSelf && !form.current_password) {
      setError('Current password is required.');
      return;
    }
    if (form.new_password !== form.confirm_password) {
      setError('New password and confirmation do not match.');
      return;
    }
    if (form.new_password.length < 10) {
      setError('New password must be at least 10 characters.');
      return;
    }

    setStatus('submitting');
    setError(null);

    try {
      const url = isSelf
        ? `${BASE_URL}/users/password`
        : `${BASE_URL}/users/${user.id}`;

      const body = isSelf
        ? { current_password: form.current_password, new_password: form.new_password }
        : { password: form.new_password };

      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401 && isSelf) {
          throw new Error('Current password is incorrect.');
        }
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
        <h3 className="font-bold text-lg text-center text-secondary">
          {isSelf ? 'Change Password' : `Change Password — ${user?.first_name} ${user?.last_name}`}
        </h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {isSelf && (
            <>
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
            </>
          )}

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
            minLength={10}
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