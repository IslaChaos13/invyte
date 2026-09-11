import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import forgot from "../assets/forgot.png"
import FormField from '../components/common/FormField'

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter your email address');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError('');

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!response.ok && response.status >= 500) {
        throw new Error('Something went wrong. Please try again.');
      }

      setStatus('sent');
      nav('/', {
        state: {
          message: `If an account exists for ${email}, we've sent a link to reset your password. It expires in 10 minutes. Don't forget to check your junk or spam folder.`,
        },
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again');
      setStatus('error');
    }
  };

  return (
    <div className='flex justify-center items-center min-h-screen bg-base-content p-4'>
      <div className="card bg-base-200 w-96 shadow-sm items-center">

        <div className='card-body flex flex-col items-center gap-4'>

          <figure className='m-4'>
            <img
              src={forgot}
              alt="Forgot Password" />
          </figure>

          <h1 className='text-xl font-bold text-center text-primary'>Forgot your password?</h1>
          <p className='text-sm text-center text-info p-2'>Enter your email and we'll send you a reset link</p>

        </div>

        <form onSubmit={handleSubmit} className='flex flex-col gap-2 pb-10'>
          <div className='form-control w-full'>
           <FormField 
            label='Email Address:'
            id='email'
            type='email'
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
            placeholder='email@example.com'
            className='text-center text-accent p-2'
            required
           />
           
          </div>


          <button className="btn btn-primary w-full" type='Submit'> Send reset link</button>

        </form>


      </div>
    </div>
  )
}
