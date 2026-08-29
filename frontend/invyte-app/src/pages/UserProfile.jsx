import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserProfile() {

  const { user, logout } = useAuth();
  const [ error, setError ] = useState("")
  const nav = useNavigate();

  const fInitial = user?.first_name?.[0]?.toUpperCase() ?? "";
  const lInitial = user?.last_name?.[0]?.toUpperCase() ?? "";

  const handleLogout = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await logout();
      nav("/")
    } catch (error){
      setError(error.message)
    }    
  };

  return(
    <>
<div className="navbar bg-base-100 shadow-sm">
  <div className="navbar-start">
    <div className="dropdown">
      <div tabindex="0" role="button" className="btn btn-ghost btn-circle">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" /> </svg>
      </div>
      <ul
        tabindex="-1"
        className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
        <li><a>Events</a></li>
        <li><a>Calendar</a></li>
        <li><a>Reservations</a></li>
      </ul>
    </div>
  </div>
  <div className="navbar-center">
    <a className="btn btn-ghost text-xl">Invyte</a>
  </div>
  <div className="navbar-end">
    <div className="avatar avatar-placeholder">
       <div className="bg-neutral text-neutral-content w-12 rounded-full">
 <span className="text-xl">{fInitial}{lInitial}</span>
  </div>
    </div>
    < button className="btn" onClick={handleLogout}>Logout</button>
  
  </div>
</div>

<div className='flex flex-col items-center justify-center bg-base-200 p-6 gap-6'>

<div className='flex flex-wrap justify-center gap-6 w-full max-w-4xl'>

  <div className='card w-full sm:w-80 bg-base-100 shadow-xl p-6'>
    <div className="avatar avatar-placeholder">
  <div className="bg-neutral text-neutral-content w-24 rounded-full">
    <span className="text-3xl">{fInitial}{lInitial}</span>
  </div>
</div>
    <h2 className='card-title justify-center text-center'>{user?.rank} {user?.first_name} {user?.last_name}</h2>
    <p className='text-center'>Need to update your profile?</p>
    <div className='card-actions justify-center mt-4'>
      <button className='btn btn-primary'>UPDATE PROFILE</button>
    </div>
  </div>

    <div className='card w-full sm:w-80 bg-base-100 shadow-xl p-6'>
    <h2 className='card-title justify-center text-center'>Change Password</h2>
    <p className='text-center'>Make your password stronger, or change it if someone else knows it.</p>
    <div className='card-actions justify-center mt-4'>
      <button className='btn btn-primary'>CHANGE PASSWORD</button>
    </div>
  </div>
</div>
</div>


    </>
  )

}