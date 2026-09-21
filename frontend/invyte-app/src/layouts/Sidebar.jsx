
import { create, home, calendar, envelope, toolbox, admin } from '../assets/assetindex'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SideBar({ role }) {

  const navigate = useNavigate();
  const [activeLabel, setActiveLabel] = useState('Create')

    const allowedRoles = ['admin', 'host']

  if (!allowedRoles.includes(role)){
    return null;
  }
  const sideNav = [
    { icon: home, label: 'Host HUB', path: '/host/dashboard', role: ['admin', 'host'] },
    { icon: create, label: 'Create', path: '/events/create-event' , role: ['admin','host'] },
    { icon: calendar, label: 'Calendar', path: '/host/dashboard?calendar=open', role: ['admin', 'host'] },
    { icon: envelope, label: 'Envelope', role: ['admin', 'host'] },
    { icon: toolbox, label: 'Toolbox', role: ['admin', 'host'] },
    { icon: admin, label: 'Admin', path: '/admin/users', role: ['admin'] }
  ]

  const visibleNav = sideNav.filter((item) => !item.role || item.role.includes(role))

  return (
    <div className='app-sidebar'>
      {visibleNav.map((item) => {
        const isActive = item.label === activeLabel;
        return (
          <button
            key={item.label}
            onClick={() => {
              if (item.path) {
                navigate(item.path);
              } else {
                setActiveLabel(item.label);
              }
            }}
            className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}

          >
            <img src={item.icon} alt={item.label} className='sidebar-icon' />
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}