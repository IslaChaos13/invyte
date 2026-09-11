import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom'

const nav_items = [
  { label: 'User Dashboard', href: '/admin/users', role: ['admin'] },
  { label: 'Host Dashboard', href: '/dashboard', role: ['admin', 'host'] },
  // { label: 'Host Management', href: '/admin/hosts', role: ['admin', 'host'] },
]

export default function TopNavBar({ role }) {

  const { logout, user } = useAuth()
  const nav = useNavigate();
  const [error, setError] = useState('');

  const visibleItems = nav_items.filter(item => item.role.includes(role))

  const fInitial = user?.first_name?.[0]?.toUpperCase() ?? '';
  const lInitial = user?.last_name?.[0]?.toUpperCase() ?? '';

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

  return (
    <>
      <div className="navbar bg-base-content shadow-sm">
        <div className="navbar-start">
          <ul className="menu menu-vertical lg:menu-horizontal bg-base-300 gap-2 rounded-box">
            {visibleItems.map(item => (
              <li key={item.href}>
                <Link to={item.href}>{item.label}</Link>

              </li>
            ))}
          </ul>
        </div>
        <div className='navbar-center'><span className='text-xl text-accent font-bold'>INVYTE</span></div>

        <div className="navbar-end gap-2 ml-auto">
          <div className="avatar avatar-placeholder "><div className="ring-primary ring-offset-base-100 w-9 rounded-full ring-2 ring-offset-2 mr-4"><span className="text-xl text-accent">{fInitial}{lInitial}</span></div>
          <ul className='menu menu-horizontal bg-base-200 gap-2 rounded-box'>
            <li><Link to={`/${user?.id}`}>Profile</Link></li>
            <li><Link onClick={handleLogout}>Logout</Link></li>
          </ul>
          
          </div>
       
        </div>
      </div>
    </>
  )
}