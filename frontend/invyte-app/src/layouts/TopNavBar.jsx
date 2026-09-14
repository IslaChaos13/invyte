import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom'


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
    { className: 'nav-link', label: 'Profile', href: `/${user?.id}`, role: ['admin', 'host', 'user'] },
    { className: 'nav-link', label: 'User Dashboard', href: '/admin/users', role: ['admin'] },
    { className: 'nav-link', label: 'Host Dashboard', href: '/dashboard', role: ['admin', 'host'] },
    // { label: 'Host Management', href: '/admin/hosts', role: ['admin', 'host'] },
  ]

  const nav_items_right = [
    { className: 'nav-link', label: 'Calendar', role: ['admin', 'host', 'user'] },
    { className: 'nav-link', label: 'Log Out', onClick: handleLogout, role: ['admin', 'host', 'user'] }
  ]

  const visibleItems = nav_items.filter(item => item.role.includes(role))
  const visibleItems_right = nav_items_right.filter(item => item.role.includes(role))


  // const fInitial = user?.first_name?.[0]?.toUpperCase() ?? '';
  // const lInitial = user?.last_name?.[0]?.toUpperCase() ?? '';


  return (
    <>
      <div className="navbar bg-base-content shadow-sm">
        <div className="navbar">
         
          <ul className="nav-group nav-left">
            {visibleItems.map(item => (
              <li key={item.href}
                className={item.className}>

                <Link to={item.href}>{item.label}</Link>

              </li>
            ))}
          </ul>
        </div>
        <div className="navbar-logo">
          <span>IN</span>
        </div>

        <div className="nav-group nav-right">
          <ul className='menu menu-horizontal bg-base-200 gap-2 rounded-box'>
         {visibleItems_right.map(item => (
              <li key={item.label}
                className={item.className}>
                {item.onClick ? (
                  <a href="#" onClick={item.onClick}>{item.label}</a>
                ) : (
                  <Link to={item.href}>{item.label}</Link>
                )}
              </li>
            ))}
          </ul>

        </div>

      </div>

    </>
  )
}