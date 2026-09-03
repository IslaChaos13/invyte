import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom'

const nav_items = [
  { label: 'User Dashboard', href: '/admin/users', role: ['admin'] },
  { label: 'Event Dashboard', href: '/admin/events', role: ['admin', 'host'] },
  { label: 'Host Management', href: '/admin/hosts', role: ['admin', 'host'] },
  { label: 'Template Management', href: '/admin/templates', role: ['admin'] },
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
      <div className="navbar bg-base-100 shadow-sm">
        <div className="navbar-start">
          <ul className="menu menu-vertical lg:menu-horizontal bg-base-300 gap-2 rounded-box">
            {visibleItems.map(item => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className='navbar-center'>INVYTE</div>

        <div className="navbar-end">
          <div className="avatar avatar-placeholder"><div className="ring-primary ring-offset-base-100 w-9 rounded full ring-2 ring-offset-2"><span className="text-xl">{fInitial}{lInitial}</span></div></div>
          <ul className="menu menu-horizontal gap-2">
            <li><a href="/profile">Profile</a></li>
            <li><a onClick={handleLogout}>Logout</a></li>
          </ul>
        </div>
      </div>
    </>
  )
}