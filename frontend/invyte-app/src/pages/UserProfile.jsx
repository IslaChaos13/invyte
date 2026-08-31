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

<div class="card bg-base-100 border border-base-300 shadow-sm">
  <div class="card-body">



      <div class="flex-1">
        <h2 class="card-title">{user?.rank} {user?.first_name} {user?.last_name}</h2>
        <p class="text-base-content/60">{user?.role.charAt(0).toUpperCase() + user?.role.slice(1)}</p>

        <div class="mt-2 flex gap-2">
          <span class="badge badge-primary">Host</span>
          <span class="badge badge-success">Active</span>
        </div>
      </div>

      <button class="btn btn-outline btn-sm">
        Edit
      </button>
    </div>

    <div class="divider divider-info"></div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

      <div>
        <div class="text-sm text-base-content/50">Email</div>
        <div class="font-medium">{user?.email}</div>
      </div>

      <div>
        <div class="text-sm text-base-content/50">Phone</div>
        <div class="font-medium">{user?.phone}</div>
      </div>

      <div>
        <div class="text-sm text-base-content/50">Organization</div>
        <div class="font-medium">Smith Events</div>
      </div>

      <div>
        <div class="text-sm text-base-content/50">Member Since</div>
        <div class="font-medium">August 2026</div>
      </div>

    </div>

  </div>
</>
  )

}