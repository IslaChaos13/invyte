import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import { create, home, group, envelope, toolbox, admin } from '../assets/assetindex';

export default function SideBar({role}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeLabel, setActiveLabel] = useState('Create')


  const sideNav = [
    { icon: create, label: 'Create', path: '/create-event' },
    { icon: home, label: 'Home' },
    { icon: group, label: 'Group' },
    { icon: envelope, label: 'Envelope' },
    { icon: toolbox, label: 'Toolbox' },
    { icon: admin, label: 'Admin', path: '/admin/users', role: ['admin']}

  ]
  const visibleNav = sideNav.filter((item)=> !item.role || item.role.includes(user?.role))

  return (
    <>
      <div className='w-28 bg-base-100 rounded-[var(--radius-box)] shadow-sm flex flex-col items-center py-6 gap-2'>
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
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-[var(--radius-field)] ${
              isActive ? 'bg-base-200 text-base-content font-semibold' : 'text-[var(--color-muted)]'
            }`}
          >
              <img src={item.icon} alt={item.label} className='w-[22px] h-[22px] rounded-full' />
              <span className='text-xs'>{item.label}</span>


            </button>
          )
        })}

      </div>
    </>
  )
}