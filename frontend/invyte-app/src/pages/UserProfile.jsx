import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EditUser } from '../components/EditUser';
import password from '../assets/password.png';
import  ChangePassword from '../components/ChangePassword';


export default function UserProfile() {
  const { user, logout, updateUser } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const fInitial = currentUser?.first_name?.[0]?.toUpperCase() ?? '';
  const lInitial = currentUser?.last_name?.[0]?.toUpperCase() ?? '';


  const handleLogout = async (e) => {
   e.preventDefault();
    setError('');
    try {
      await logout();
      nav('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return(
    <>
 <div className="navbar bg-base-100 shadow-sm">
  <div className="navbar-start">
<ul className="menu menu-vertical lg:menu-horizontal bg-base-200 rounded-box">
  <li><a>Calendar</a></li>
  <li><a>Reservations</a></li>
  <li><a>Profile</a></li>
</ul>
  </div>
  

<div className="navbar-center">
<a className="btn btn-ghost text-xl text-center">INVYTE</a>
</div>
  
<div className='navbar-end'>
  <a className="btn btn-ghost text-small" onClick={handleLogout}>Logout</a>
</div>
</div>

<div className="card card-border bg-base-100 card-xl shadow-sm m-auto w-full max-w-4xl">
  <div className="card-body">
    <div className="flex flex-row gap-4 flex-wrap justify-center">
      <div className="card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]">
        <div className="card-body">
          <div className="avatar avatar-placeholder"><div className="ring-primary ring-offset-base-100 w-15 rounded full ring-2 ring-offset-2"><span className="text-xl">{fInitial}{lInitial}</span></div></div>
          <div className="text-center text-l p-2 text-primary">{user?.rank}{" "}{user?.first_name}{" "}{user?.last_name}</div>
           <div className="text-left text-sm text-primary-content p-2">Role: {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)}</div>
          <div className="text-left text-sm text-primary-content p-2">Email: {user?.email}</div>
           <div className="text-left text-sm text-primary-content p-2">Phone: {user?.phone}</div>
           <button className="btn btn-soft btn-primary" onClick={() =>setShowEdit(true)}>Edit</button>

           {showEdit && (
            <EditUser
            key={user?.id}
            user={user}
            onClose={() => setShowEdit(false)}
            onUserUpdated={updateUser}
            />
           )}
             
        </div>
      </div>
      <div className="card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]">
        <div className="card-body">
          < img src={password} alt="Password" className="w-20 h-20 m-auto" />
          <div className="text-center text-base p-2 text-secondary">Need to strengthen your password or think someone may know it? Change it here. </div>
          <button className="btn btn-soft btn-primary" onClick={() =>setShowPassword(true)}>Change</button>
          {showPassword && (
            <ChangePassword
            key={user?.id}
            user={user}
            onClose={() => setShowPassword(false)}
            onPasswordChanged={updateUser}
            />  
          )}
        </div>
      </div>
      <div className="card bg-base-100 card-md shadow-sm flex-1 min-w-[200px]">
        <div className="card-body">
          <div className="card-title">Calendar</div>
        </div>
      </div>
    </div>
  </div>
</div>
    </>
  )
}