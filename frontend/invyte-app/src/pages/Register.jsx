import { useState } from 'react';
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom';
import leftArrow from '../assets/left-arrow.png';

export default function Register() {

  const nav = useNavigate();
  const { register } = useAuth();
  const initialForm = { rank: '', first_name: '', last_name: '', email: '', phone: '', password: '' };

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
    } catch (err){
      setStatus('idle');
      setError(err.message);
    }
  }

  return (
    <div className='flex item-center justify-center bg-base 200 p-4'>

     <img src={leftArrow} alt="Back" className="w-6 h-6 cursor-pointer" onClick={() => nav(-1)} />

    
    <form className="card w-full max-w-md bg-base-100 shadow-xl p-6 flex flex-col space-y-3" onSubmit={handleRegister}>
      <h1 className="text-xl font-bold text-center text-primary ">CREATE YOUR ACCOUNT</h1>
      <p className="text-sm text-center text-primary-content">Get started with Invyte</p>

      {error && <p className="text-sm text-error text-center">{error}</p>}

      <div className='form-conttrol w-full'>
        <label className='label' htmlFor='rank'>
          <span className='label-text text-secondary'>Rank</span>
        </label>
      
      <input
      id='rank'
      name='rank'
      type='text'
      className='input input-bordered w-full text-center'
      placeholder='Rank'
      value={form.rank}
      onChange={handleChange}
      />
      </div>

       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='first_name'>
          <span className='label-text text-secondary'>First Name</span>
        </label>
      
      <input
      id='first_name'
      name='first_name'
      type='text'
      className='input input-bordered w-full text-center'
      placeholder='First Name'
      value={form.first_name}
      onChange={handleChange}
      />
      </div>
      
  
       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='last_name'>
          <span className='label-text text-secondary'>Last Name</span>
        </label>
      
      <input
      id='last_name'
      name='last_name'
      type='text'
      className='input input-bordered w-full text-center'
      placeholder='Last Name'
      value={form.last_name}
      onChange={handleChange}
      />
      </div>

           <div className='form-conttrol w-full'>
        <label className='label' htmlFor='phone'>
          <span className='label-text text-secondary text-center'>Phone</span>
        </label>
      
      <input
      id='phone'
      name='phone'
      type='phone'
      className='input input-bordered w-full text-center'
      placeholder='(123) 456-7890'
      value={form.phone}
      onChange={handleChange}
      />
      </div>

        <div className='form-conttrol w-full'>
        <label className='label' htmlFor='email'>
          <span className='label-text text-secondary'>Email Address</span>
        </label>
      
      <input
      id='email'
      name='email'
      type='email'
      className='input input-bordered w-full text-center'
      placeholder='email@example.com'
      value={form.email}
      onChange={handleChange}
      />
      </div>

       <div className='form-conttrol w-full'>
        <label className='label' htmlFor='password'>
          <span className='label-text text-secondary'>Password</span>
        </label>
      
      <input
      id='password'
      name='password'
      type='password'
      className='input input-bordered w-full text-center'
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