import { useState } from 'react';
import { useNavigate } from 'react-router-dom'

export default function Register (){
  const nav = useNavigate();
  const initialForm = { rank: 'Rank', first_name : 'First name', last_name: 'Last name', email: 'email@example.com', phone: '123-456-7890' };

  const [ form, setForm ] = useState(initialForm);
  const [ status, setStatus ] = useState('idle')
  const [ error, setError ] = useState('')


  return(
    <>
 <form className="space-y-3">
  <h1 className='text-xl font-large text-center'>Create your account</h1>
  <p className='text-sm font-small text-center'> Get started with Invyte</p>

  <label className='form-control'>
    <div className='label'>
      <span className='label-text-p2'>Rank</span>
        </div>
  </label>
      <input 
      id='rank'
      type='text'
      className='input input-bordered w-full'
      />
        
        <label className='form-control'>
    <div className='label'>
      <span className='label-text-p2'>First Name</span>
        </div>
  </label>
      <input 
      id='first_name'
      type='text'
      className='input input-bordered w-full'
      />

          <label className='form-control'>
    <div className='label'>
      <span className='label-text-p2'>Last Name</span>
        </div>
  </label>
      <input 
      id='last_name'
      type='text'
      className='input input-bordered w-full'
      />
 
        <label className='form-control'>
    <div className='label'>
      <span className='label-text-p2'>Email Address</span>
        </div>
  </label>
      <input 
      id='email'
      type='email'
      className='input input-bordered w-full'
      />
  
      <label className='form-control'>
    <div className='label'>
      <span className='label-text-p2'>Password</span>
        </div>
  </label>
      <input 
      id='password'
      type='text'
      className='input input-bordered w-full'
      />

    {/*Password is not beng posted to the database*/}




  <button>Register</button>




 </form>
    </>
  )
}

// function createUser(userData) {
//   return db('users')
//     .insert(userData)
//     .returning([
//       'id',
//       'first_name',
//       'last_name',
//       'email',
//       'role',
//       'rank',
//       'phone',
//       'created_at',
//       'updated_at'
//     ])