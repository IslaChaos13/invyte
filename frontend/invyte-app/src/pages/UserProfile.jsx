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

{/*card bg-base-100 w-96 shadow-sm*/}

<div className="flex flex-wrap"> 
<div className="avatar avatar-placeholder">
  <div className="bg-neutral text-neutral-content w-24 rounded-full">
    <span className="text-3xl">{fInitial}{lInitial}</span>
  </div>
</div>
  <div className="card-body items-center text-center">
    <h2 className="card-title">{user?.rank} {user?.first_name} {user?.last_name}</h2>
    <p>A card component has a figure, a body part, and inside body there are title and actions parts</p>
    <div className="card-actions">
      <button className="btn btn-primary">UPDATE PROFILE</button>
    </div>
  </div>
  <div className="card-body items-center text-center">
    <h2 className="card-title">Change password</h2>
    <p>Make your password stronger, or change it if someone else knows it.</p>
    <div className="card-actions">
      <button className="btn btn-primary">CHANGE PASSWORD</button>
    </div>
</div>
</div>



    </>
  )

}