import { useState } from 'react';
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom';

const BASE_URL = 'http://localhost:8000/api';

export default function Register({ onSuccess }) {
  const nav = useNavigate();
  const initialForm = { rank: '', first_name: '', last_name: '', email: '', phone: '', password: '' };

  const { setUser } = useAuth();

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
      await Register(form);
      setStatus('idle');
      setForm(initialForm);
      nav('/');
    } catch (err){
      setStatus('idle');
      setError(err.message);
    }
    //   const res = await fetch(`${BASE_URL}/auth/register`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(form),
    //     credentials: 'include',
    //   });

    //   const data = await res.json();

    //   if (!res.ok) {
    //     throw new Error(data.error || 'Could not create your account.');
    //   }

    //   setUser(data.user)
    //   setStatus('idle');
    //   setForm(initialForm);
    //   onSuccess?.(data.user, data.token);
    //   nav('/me');
    // } catch (err) {
    //   setStatus('idle');
    //   setError(err.message);
    // }
  }

  return (
    <div className='flex item-center justify-center bg-base 200 p-4'>

    
    <form className="card w-full max-w-md bg-base-100 shadow-xl p-6 flex flex-col space-y-3" onSubmit={handleRegister}>
      <h1 className="text-xl font-bold text-center">Create your account</h1>
      <p className="text-sm text-center">Get started with Invyte</p>

      {error && <p className="text-sm text-error text-center">{error}</p>}

      <div className='form-conttrol w-full'>
        <label className='label' htmlFor='rank'>
          <span className='label-text'>Rank</span>
        </label>
      
      <input
      id='rank'
      name='rank'
      type='text'
      className='input input-bordered w-full'
      placeholder='Rank'
      value={form.rank}
      onChange={handleChange}
      />
      </div>

       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='first_name'>
          <span className='label-text'>First Name</span>
        </label>
      
      <input
      id='first_name'
      name='first_name'
      type='text'
      className='input input-bordered w-full'
      placeholder='First Name'
      value={form.first_name}
      onChange={handleChange}
      />
      </div>
      
  
       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='last_name'>
          <span className='label-text'>Last Name</span>
        </label>
      
      <input
      id='last_name'
      name='last_name'
      type='text'
      className='input input-bordered w-full'
      placeholder='Last Name'
      value={form.last_name}
      onChange={handleChange}
      />
      </div>

        <div className='form-conttrol w-full'>
        <label className='label' htmlFor='email'>
          <span className='label-text'>Email Address</span>
        </label>
      
      <input
      id='email'
      name='email'
      type='email'
      className='input input-bordered w-full'
      placeholder='email@example.com'
      value={form.email}
      onChange={handleChange}
      />
      </div>

       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='password'>
          <span className='label-text'>Password</span>
        </label>
      
      <input
      id='password'
      name='password'
      type='password'
      className='input input-bordered w-full'
      placeholder='**********'
      value={form.password}
      onChange={handleChange}
      />
      </div>


      <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
        {status === 'submitting' ? 'Registering...' : 'Register'}
      </button>
    </form>
    </div>
  );
}