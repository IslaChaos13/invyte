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

  const nav_items_right = [
    { className: 'nav-link', label: 'Profile', href: `/users/${user?.id}`, role: ['admin', 'host', 'user'] },

    { className: 'nav-link', label: 'Log Out', onClick: handleLogout, role: ['admin', 'host', 'user'] }
  ]
  const visibleItems_right = nav_items_right.filter(item => item.role.includes(role))


  return (
    <>
     <div className="app-topbar">

      <div className="topbar-hump">
        <div className="topbar-logo">
          <img src={envelope} alt='Invyte' />
        </div>
      </div>

      <div className="topbar-bar">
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

    </div>
    </>
  )
}