import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { EditUser } from '../components/users/EditUser';
import EventLookup from '../components/events/EventLookup'
import password from '../assets/password.png';
import ChangePassword from '../components/auth/ChangePassword';
import TopNavBar from '../layouts/TopNavBar';
import MyRsvps from '../components/rsvp/MyRSVPs';
import Modal from '../components/common/Modal';

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
 

  return (
    <>
      <TopNavBar role={user?.role} />

      <div className="card card-border bg-base-100 card-xl shadow-sm m-auto w-full ">
        <div className="card-body">
          <div className="flex flex-row gap-4 flex-wrap justify-center">
            <div className="card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]">
              <div className="card-body">
                <h1 className='text-center text-xl text-primary'>{user?.rank}{" "}{user?.first_name}{" "}{user?.last_name}</h1>

                <div className='text-left text-md text-divrimary-content place-content-center'>
                  <ul>
                    <li>Duty Title: {user?.duty_title || 'Update your duty title'}</li>
                    <li>Email: {user?.email}</li>
                    <li>Role: {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)}</li>
                    <li>Phone: {user?.phone}</li>
                  </ul>
                </div>

                <button className="btn btn-soft btn-primary" onClick={() => setShowEdit(true)}>Edit</button>

                <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Profile">
                  <EditUser
                    key={user?.id}
                    user={user}
                    onClose={() => setShowEdit(false)}
                    onUserUpdated={updateUser}
                  />
                </Modal>
              </div>
            </div>

            <div className="card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]">
              <div className="card-body">
                <img src={password} alt="Password" className="w-20 h-20 m-auto" />
                <div className="text-center text-base p-2 text-primary-content">Need to strengthen your password or think someone may know it? Change it here. </div>
                <button className="btn btn-soft btn-primary" onClick={() => setShowPassword(true)}>Change</button>

                <Modal isOpen={showPassword} onClose={() => setShowPassword(false)} title="Change Password">
                  <ChangePassword
                    key={user?.id}
                    user={user}
                    onClose={() => setShowPassword(false)}
                    onPasswordChanged={() => setShowPassword(false)}
                  />
                </Modal>
              </div>
            </div>

            <div className='card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]'>
              <EventLookup/>
            </div>
          </div>

          <div className='card bg-base-300 card-xl shadow-sm flex-1 min-w-[200px]'>
            <MyRsvps/>
          </div>
        </div>
      </div>
    </>
  )
}