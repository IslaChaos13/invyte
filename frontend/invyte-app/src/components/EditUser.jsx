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
        <h3 className="font-bold text-lg text-center text-secondary">Edit Profile</h3>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
           <label htmlFor="rank" className="label text-secondary-content">
            <span className="label-text text-sm">Rank</span>
          </label>
            <input
            name="rank"
            value={editUser?.rank?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
            placeholder="Rank"
          />
          <label htmlFor="first_name" className="label text-secondary-content">
            <span className="label-text text-sm">First Name</span>
          </label>
            <input
            name="first_name"
            value={editUser?.first_name ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
            placeholder="First name"
          />
          <label htmlFor="last_name" className="label text-secondary-content">
            <span className="label-text text-sm">Last Name</span>
          </label>

 <input
            name="last_name"
            value={editUser?.last_name ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
            placeholder="Last name"
          />

          <label htmlFor="phone" className="label text-secondary-content">
            <span className="label-text text-sm">Phone</span>
          </label>
      
          <input
            name="phone"
            value={editUser?.phone ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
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