import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext'
import FormField from '../common/FormField'
import { validatePhone } from '../../utils/validation';
import '../../../src/App.css'
const BASE_URL = 'http://localhost:8000/api';

export function EditUser({ user, onUserUpdated, onClose }) {

  const {user: currentUser } = useAuth()
  const isAdmin = currentUser?.role === 'admin'

  const [editUser, setEditUser] = useState(user);
  const [status, setStatus] = useState('idle'); // idle | submitting
  const [error, setError] = useState('');

  useEffect(() => {
    setEditUser(user);
  }, [user]);

  function handleChange(e) {
    const { name, value } = e.target;
    setEditUser((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!editUser) return;

    const phoneError = validatePhone(editUser.phone);

    if (phoneError) {
      setError(phoneError || 'Please enter a valid phone number.');
      return;
    }

    setStatus('submitting');
    setError('');

    try {
      const url = isAdmin ? `${BASE_URL}/admin/users/${editUser.id}` :
      `${BASE_URL}/users/${editUser.id}`;

      const response = await fetch(url, {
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

          { isAdmin && (
            <FormField
              id='role'
              label="Role: enter admin, host, or user"
              type='text'
              name='role'
              className='input input-bordered w-full text-center capitalize-first'
              placeholder='Admin, Host, or User'
              value={editUser?.role}
              onChange={handleChange}
            />
          )}

          <label htmlFor="rank" className="label text-secondary-content">
            <span className="label-text text-sm">Rank</span>
          </label>
          <input
            id="rank"
            name="rank"
            value={editUser?.rank ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
            placeholder="Rank"
          />
          <label htmlFor="first_name" className="label text-secondary-content">
            <span className="label-text text-sm">First Name</span>
          </label>
          <input
            id="first_name"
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
            id="last_name"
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
            id="phone"
            type='tel'
            name="phone"
            value={editUser?.phone ?? ''}
            onChange={handleChange}
            className="input input-bordered w-full text-center "
            placeholder="Phone"
          />

          {error && <p className="text-error text-sm text-center">{error}</p>}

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