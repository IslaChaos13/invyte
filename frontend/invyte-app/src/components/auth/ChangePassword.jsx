import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import FormField from '../common/FormField';
import { BASE_URL } from '../../api/auth';
import { Form } from 'react-router-dom';


export default function ChangePassword({ user, onPasswordChanged, onClose }) {
  const { user: currentUser } = useAuth();
  const isSelf = currentUser?.id === user?.id;
  const isAdmin = currentUser?.role === 'admin';
  const canEdit = isSelf || isAdmin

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

    if (!canEdit) {
      setError('You do not have permission to change this password.');
      return
    }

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
        : `${BASE_URL}/admin/users/${user.id}/password`;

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
        if (response.status === 403) {
          throw new Error('You do not have permission to change this password.')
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

  if (!canEdit) {
    return (
      <div className='create-event-form'>
        <p className='text-error text-sm'>
          You do not have permission to chane this password.
        </p>
        <div className='modal-actions flex justify-center gap-4 mt-4'>
          <button type='button' className='btn' onClick={onClose}>Close</button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="create-event-form">
      {isSelf && (
        <>

          <FormField
            label='Current Password'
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

      <FormField
        label='New Password'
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

      <FormField
        label='Confirm New Password'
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