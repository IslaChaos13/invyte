import { useState } from 'react';
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom';
import FormField from '../components/common/FormField';
import leftArrow from '../assets/left-arrow.png';

export default function Register() {

  const nav = useNavigate();
  const { register, user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin'

  const initialForm = { rank: '', first_name: '', last_name: '', email: '', phone: '', password: '' };

  //Admin Account Creation
  const initialFormA = { rank: '', first_name: '', role: '', last_name: '', email: '', phone: '', password: '' };

  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    if (form.password.length < 10) {
      setStatus('idle');
      setError('Password needs to be at least 10 characters long');
      return;
    }

    setStatus('submitting');

    try {
      await register(form);
      setStatus('idle');
      setForm(initialForm);
      nav('/');
    } catch (err) {
      setStatus('idle');
      setError(err.message);
    }
  }

  return (
    <div className='flex item-center justify-center bg-base 200 p-4'>

      <img src={leftArrow} alt="Back" className="w-6 h-6 cursor-pointer" onClick={() => nav('/')} />


      <form className="card w-full max-w-md bg-base-100 shadow-xl p-6 flex flex-col space-y-3" onSubmit={handleRegister}>

        {!isAdmin && (
          <>
            <h1 className="text-xl font-bold text-center text-primary ">CREATE  ACCOUNT</h1>
            <p className="text-sm text-center text-primary-content">Get started with Invyte</p>
          </>
        )}

        {error && <p className="text-sm text-error text-center">{error}</p>}

        <FormField
          id='rank'
          label='Rank'
          name='rank'
          type='text'
          className='input input-borderd w-full text-center'
          placeholder='Rank'
          value={form.rank}
          onChange={handleChange}
        />

        <FormField
          id='first_name'
          label='First Name'
          name='first_name'
          type='text'
          className='input input-borderd w-full text-center'
          placeholder='First Name'
          value={form.first_name}
          onChange={handleChange}
        />

        <FormField
          id='last_name'
          label='Last Name'
          name='last_name'
          type='text'
          className='input input-borderd w-full text-center'
          placeholder='Last Name'
          value={form.last_name}
          onChange={handleChange}
        />

        {isAdmin && (
          <div className='form-control w-full'>
            <FormField
              id='role'
              name='role'
              className='select select-bordered w-full text-center'
              value={form.role}
              onChange={handleChange}
            />
            <option value="" disabled>Select role</option>
            <option value="user">User</option>
            <option value="host">Host</option>
            <option value="admin">Admin</option>

          </div>
        )}

        <FormField
          id='phone'
          label='Phone'
          name='phone'
          type='text'
          className='input input-borderd w-full text-center'
          placeholder='(123) 456-7890'
          value={form.phone}
          onChange={handleChange}
        />

        <FormField
          id='email'
          label='Email'
          name='email'
          type='text'
          className='input input-borderd w-full text-center'
          placeholder='example@invyte.com'
          value={form.email}
          onChange={handleChange}
        />

        <FormField
          id='password'
          label='Password'
          name='password'
          type='password'
          className='input input-borderd w-full text-center'
          placeholder='*********'
          value={form.password}
          onChange={handleChange}
        />


        <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  );
}