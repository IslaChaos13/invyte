import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import ThemeToggle from './Theme';
import { envelope, create, home, calendar, admin } from '../assets/assetindex'

const GREETINGS = [
  'Create magic, {name} ✨',
  'Who are we inviting today, {name}?',
  'Host like a pro, {name}.',
  'Your next event awaits, {name}.',
  'Make it happen, {name}.',
];
const GREETING_KEY = 'invyte_greeting_index';

// Picked once per login: stored for the session, cleared on logout.
function getGreetingIndex() {
  try {
    const saved = sessionStorage.getItem(GREETING_KEY);
    if (saved !== null && GREETINGS[Number(saved)]) return Number(saved);
    const index = Math.floor(Math.random() * GREETINGS.length);
    sessionStorage.setItem(GREETING_KEY, String(index));
    return index;
  } catch {
    return Math.floor(Math.random() * GREETINGS.length);
  }
}

const sideNav = [
  { icon: home, label: 'Host HUB', path: '/host/dashboard', role: ['admin', 'host'] },
  { icon: create, label: 'Create', path: '/events/create-event', role: ['admin', 'host'] },
  { icon: calendar, label: 'Calendar', path: '/host/dashboard?calendar=open', role: ['admin', 'host'] },
  { icon: admin, label: 'Admin', path: '/admin/users', role: ['admin'] }
]

export default function TopNavBar({ role }) {
  const { logout, user } = useAuth()
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [activeLabel, setActiveLabel] = useState('Create');
  const [greetingIndex] = useState(getGreetingIndex);
  const greeting = user?.first_name
    ? GREETINGS[greetingIndex].replace('{name}', user.first_name)
    : '';

  const visibleNav = sideNav.filter((item) => item.role.includes(role))

  const handleLogout = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await logout();
      try { sessionStorage.removeItem(GREETING_KEY); } catch { /* ignore */ }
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

      <div className="topbar-hump" />
      <div className="topbar-logo">
        <img src={envelope} alt='Invyte' />
      </div>

      <div className="topbar-bar">
        <div className='topbar-nav'>
          {visibleNav.map((item) => {
            const isActive = item.label === activeLabel;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setActiveLabel(item.label);
                  if (item.path) nav(item.path);
                }}
                className={`topbar-nav-item ${isActive ? 'topbar-nav-item-active' : ''}`}
              >
                <img src={item.icon} alt={item.label} className='topbar-nav-icon' />
                <span className='topbar-nav-label'>{item.label}</span>
              </button>
            )
          })}
        </div>

        {greeting && <div className="topbar-greeting">{greeting}</div>}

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