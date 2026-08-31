import { useState } from 'react';

const BASE_URL = 'http://localhost:8000/api';

export function EditUser({ user, onUserUpdated, onClose }) {
  const [editUser, setEditUser] = useState(user);
  const [status, setStatus] = useState('idle'); // idle | submitting
  const [error, setError] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setEditUser((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!editUser) return;

    setStatus('submitting');
    setError(null);

    try {
      const response = await fetch(`${BASE_URL}/users/${editUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editUser),
      });

      if (!response.ok) {
        throw new Error(`Update failed (${response.status})`);
      }

      const result = await response.json();
      const updated = result.user ?? editUser;
      onUserUpdated?.(updated);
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
        <h3 className="font-bold text-lg">Edit Profile</h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <input
            name="first_name"
            value={editUser?.first_name ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full"
            placeholder="First name"
          />
          <input
            name="last_name"
            value={editUser?.last_name ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full"
            placeholder="Last name"
          />
          <input
            name="email"
            value={editUser?.email ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full"
            placeholder="Email"
          />
          <input
            name="phone"
            value={editUser?.phone ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full"
            placeholder="Phone"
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