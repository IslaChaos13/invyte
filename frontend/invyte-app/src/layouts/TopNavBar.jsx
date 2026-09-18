import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import ThemeToggle from './Theme';
import { envelope } from '../assets/assetindex'

export default function TopNavBar({ role }) {
  const { logout, user } = useAuth()
  const nav = useNavigate();
  const [error, setError] = useState('');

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


  const nav_items = [
    { className: 'nav-link', label: 'Calendar', href: '/host/dashboard?calendar=open', role: ['admin', 'host'] },
    { className: 'nav-link', label: 'User Dashboard', href: '/admin/users', role: ['admin'] },
    { className: 'nav-link', label: 'Host Dashboard', href: '/host/dashboard', role: ['admin', 'host'] },
  ]

  const nav_items_right = [
    { className: 'nav-link', label: 'Profile', href: `/users/${user?.id}`, role: ['admin', 'host', 'user'] },

    { className: 'nav-link', label: 'Log Out', onClick: handleLogout, role: ['admin', 'host', 'user'] }
  ]

  const visibleItems = nav_items.filter(item => item.role.includes(role))
  const visibleItems_right = nav_items_right.filter(item => item.role.includes(role))


  // const fInitial = user?.first_name?.[0]?.toUpperCase() ?? '';
  // const lInitial = user?.last_name?.[0]?.toUpperCase() ?? '';


  return (
    <>
      <div className="app-topbar">
        <div className="topbar-bar">
          <div className="topbar-actions">
            {visibleItems.map(item => (
              <div key={item.href} className='topbar-action'>
                <Link to={item.href}>{item.label}</Link>
              </div>
            ))}
          </div>

          <div className='topbar-actions'>
            <ThemeToggle />
            {visibleItems_right.map(item => (
              <div key={item.label} className='topbar-action'>
                {item.onClick ? (
                  <a href="#" onClick={item.onClick}>{item.label}</a>
                ) : (
                  <Link to={item.href}>{item.label}</Link>
                )}
              </div>
            ))}
          </div>
        </div>


        <div className="topbar-hump"></div>

        <div className="topbar-logo">
          <img src={envelope} alt='Invyte' />
        </div>


      </div>
    </>
  )
}