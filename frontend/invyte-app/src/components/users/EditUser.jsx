import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext'
import FormField from '../common/FormField'
import { validatePhone } from '../../utils/validation';
import '../../../src/App.css'
import { BASE_URL } from '../../api/auth';

export function EditUser({ user, onUserUpdated, onClose }) {
  const { user: currentUser } = useAuth()
  const isAdmin = currentUser?.role === 'admin'

  const [editUser, setEditUser] = useState(user);
  const [status, setStatus] = useState('idle');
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
    
    <form onSubmit={handleSubmit} className="create-event-form">
      {isAdmin && (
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

      <FormField
        label='Rank'
        id='rank'
        name='rank'
        value={editUser?.rank ?? ''}
        onChange={handleChange}
        className='input input-bordered w-full text-center'
        placeholder='rank'
      />

      <div className='grid grid-cols-2 gap-2'>
        <FormField
          label='First name'
          id='first_name'
          name='first_name'
          value={editUser?.first_name ?? ''}
          onChange={handleChange}
          className='input input-bordered w-full text-center'
          placeholder='First name'
        />

        <FormField
          label='Last name'
          id='last_name'
          name='last_name'
          value={editUser?.last_name ?? ''}
          onChange={handleChange}
          className='input input-bordered w-full text-center'
          placeholder='Last Name'
        />
      </div>

      <FormField
        label='Duty Title'
        id='duty_title'
        type='text'
        name='duty_title'
        value={editUser?.duty_title ?? ''}
        onChange={handleChange}
        placeholder="Enter your duty title."
      />

      <FormField
        label='Phone'
        id='phone'
        type='tel'
        name='phone'
        value={editUser?.phone ?? ''}
        onChange={handleChange}
        placeholder="Phone #"
      />

      {error && <p className="field-error" style={{ textAlign: 'center'}}>{error}</p>}

      <div className="modal-actions flex justify-center gap-4 mt-4">
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}