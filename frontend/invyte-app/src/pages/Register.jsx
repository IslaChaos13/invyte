import { useState } from 'react';
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom';
import FormField from '../components/common/FormField';
import leftArrow from '../assets/left-arrow.png';
import { validateEmail, validatePhone, validatePassword } from '../utils/validation';

export default function Register({ onClose, onSuccess }) {

  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || null
  const { register, createUser, user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin'

  const initialForm = { rank: '', first_name: '', last_name: '', email: '', phone: '', password: '', duty_title: '' };

  const initialFormA = { rank: '', first_name: '', role: '', last_name: '', email: '', phone: '', password: '', duty_title: '' };

  const [form, setForm] = useState(isAdmin ? initialFormA : initialForm);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState({ email: '', phone: '' });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === 'email') setFormError((prev) => ({ ...prev, email: validateEmail(value) }))
    if (name === 'phone') setFormError((prev) => ({ ...prev, phone: validatePhone(value) }))
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    const emailError = validateEmail(form.email)
    const phoneError = validatePhone(form.phone)
    const passwordError = validatePassword(form.password)


    if (emailError) {
      setError(emailError || 'Please enter a valid email.');
      return;
    } else if (phoneError) {
      setError(phoneError);
      return;
    } else if (passwordError) {
      setError(passwordError);
      return;
    }

    setStatus('submitting');

    try {

      const newUser = isAdmin ? await createUser(form) : await register(form);

      const { password, ...formField } = form;
      const completeUser = { ...formField, ...newUser }

      setStatus('idle');
      setForm(isAdmin ? initialFormA : initialForm);

      if (onSuccess) {
        onSuccess(completeUser);
        return;
      }

      nav(redirectTo || '/');
    } catch (err) {

      setStatus('idle');
      setError(err.message);
    }
  }


  return (
    <div className='flex items-center justify-center bg-base-300 p-4'>


      <form className="card w-full max-w-3xl bg-base-200 shadow-xl p-6 flex flex-col space-y-3" onSubmit={handleRegister}>

        {!isAdmin && (
          <>
            <img
              src={leftArrow}
              alt="Back"
              className="w-6 h-6 cursor-pointer"
              onClick={() => nav(redirectTo ? `/?redirect=${encodeURIComponent(redirectTo)}` : '/')}
            />
            <h1 className="text-xl font-bold text-center text-primary ">CREATE  ACCOUNT</h1>
            <p className="text-sm text-center text-base-content/70">Get started with Invyte</p>
          </>
        )}

        {error && <p className="text-sm text-error text-center">{error}</p>}

        <FormField
          id='rank'
          label='Rank'
          name='rank'
          type='text'
          className='input input-bordered w-full text-center'
          placeholder='Rank'
          value={form.rank}
          onChange={handleChange}
        />

        <div className='grid grid-cols-2 gap-2'>

          <FormField
            id='first_name'
            label='First Name'
            name='first_name'
            type='text'
            className='input input-bordered w-full text-center'
            placeholder='First Name'
            value={form.first_name}
            onChange={handleChange}
          />

          <FormField
            id='last_name'
            label='Last Name'
            name='last_name'
            type='text'
            className='input input-bordered w-full text-center'
            placeholder='Last Name'
            value={form.last_name}
            onChange={handleChange}
          />

        </div>

        {isAdmin && (
          <div className='form-control w-full '>
            <select
              id='role'
              name='role'
              className='select select-bordered w-full'
              value={form.role}
              onChange={handleChange}
            >
              <option value="" disabled>Select role</option>
              <option value="user">User</option>
              <option value="host">Host</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        )}

        <FormField
          id='duty_title'
          label='Duty Title'
          name='duty_title'
          type='text'
          className='input input-bordered w-full text-center'
          placeholder='e.g. Event Coordinator'
          value={form.duty_title}
          onChange={handleChange}
        />

        <FormField
          id='email'
          label='Email'
          name='email'
          type='text'
          className='input input-bordered w-full text-center'
          placeholder='example@invyte.com'
          value={form.email}
          onChange={handleChange}
        />

        <div className='grid grid-cols-2 gap-2'>
          <FormField
            id='phone'
            label='Phone'
            name='phone'
            type='text'
            className='input input-bordered w-full text-center'
            placeholder='(123) 456-7890'
            value={form.phone}
            onChange={handleChange}
          />
          <FormField
            id='password'
            label='Password'
            name='password'
            type='password'
            className='input input-bordered w-full text-center'
            placeholder='*********'
            value={form.password}
            onChange={handleChange}
          />
        </div>


        <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Creating Account' : 'Create Account'}
        </button>



      </form>
    </div>
  );
}