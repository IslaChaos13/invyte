import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { EditUser } from '../components/users/EditUser';
import EventLookup from '../components/events/EventLookup'
import password from '../assets/password.png';
import ChangePassword from '../components/auth/ChangePassword';
import AppLayout from '../layouts/AppLayout';
import MyRsvps from '../components/rsvp/MyRSVPs';
import RsvpCalendar from '../components/rsvp/RsvpCalendar';
import Modal from '../components/common/Modal';

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rsvpEvents, setRsvpEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  return (
    <AppLayout showSidebar={true}>
      <div className="dashboard-content">

        <div className="flex flex-row gap-5 flex-wrap justify-center items-stretch">

          <section className="panel flex-1 flex flex-col" style={{ minWidth: 260 }}>
            <div className="panel-header">
              <span className="panel-badge">★</span>
              <h2>{user?.rank} {user?.first_name} {user?.last_name}</h2>
            </div>
            <div className="panel-divider"></div>

            <div className="flex flex-col gap-1 mb-4">
              <p className="event-detail">Duty Title: {user?.duty_title}</p>
              <p className="event-detail">Email: {user?.email}</p>
              <p className="event-detail">
                Role: <span className="status-pill capitalize-first">{user?.role}</span>
              </p>
              <p className="event-detail">Phone: {user?.phone}</p>
            </div>

            <button className="btn btn-primary mt-auto mx-auto" onClick={() => setShowEdit(true)}>
              Edit
            </button>

            <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Profile">
              <EditUser
                key={user?.id}
                user={user}
                onClose={() => setShowEdit(false)}
                onUserUpdated={updateUser}
              />
            </Modal>
          </section>

          <section className="panel flex-1 flex flex-col" style={{ minWidth: 260 }}>
            <div className="panel-header">
              <span className="panel-badge">🔒</span>
              <h2>Password</h2>
            </div>
            <div className="panel-divider"></div>

            <img src={password} alt="Password" className="w-20 h-20 m-auto" />
            <p className="empty-message">
              Need to strengthen your password or think someone may know it? Change it here.
            </p>

            <button className="btn btn-primary mt-auto mx-auto" onClick={() => setShowPassword(true)}>
              Change
            </button>

            <Modal isOpen={showPassword} onClose={() => setShowPassword(false)} title="Change Password">
              <ChangePassword
                key={user?.id}
                user={user}
                onClose={() => setShowPassword(false)}
                onPasswordChanged={() => setShowPassword(false)}
              />
            </Modal>
          </section>

          <section className="panel flex-1 flex flex-col" style={{ minWidth: 260 }}>
            <div className="panel-header">
              <span className="panel-badge">⌕</span>
              <h2>Find an Event</h2>
            </div>
            <div className="panel-divider"></div>
            <EventLookup />
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="panel lg: col-start-1">
            <div className="panel-header">
              <span className="panel-badge">📅</span>
              <h2>Calendar</h2>
            </div>
            <div className="panel-divider"></div>
            <RsvpCalendar
              events={rsvpEvents}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </section>

<div className='lg: col-start-2'>
          <MyRsvps
            onRsvpsLoaded={setRsvpEvents}
            selectedDate={selectedDate}
            onClearDateFilter={() => setSelectedDate(null)}
          />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}