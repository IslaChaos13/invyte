import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'
import ForgotPassword from '../pages/ForgotPassword'
import ResetPassword from '../pages/ResetPassword'
import UserDashboard from '../pages/UserDashboard'
import HostDashboard from '../pages/HostDashboard'
import EditEvent from '../pages/EditEvent'
import RSVPForm from '../components/rsvp/RSVPForm'
import { EventProvider } from '../context/EventContext'
import EventAttendeeList from '../components/events/EventAttendeeList'
import EventFormWithPreview from '../components/events/Eventformwithpreview'
import InviteLanding from '../pages/InviteLanding'

function AppRoutes() {
  return (
    <Routes>

      <Route path='/' element={<InvytePortal />} />
      <Route path='/login' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/reset-password' element={<ResetPassword />} />
      

      <Route path='users/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
      
      <Route path='/admin/users' element={<ProtectedRoute requiredRole='admin'><UserDashboard /></ProtectedRoute>} />
      <Route path='/host/dashboard' element={<ProtectedRoute requiredRole={['admin', 'host']}><HostDashboard /></ProtectedRoute>} />


      <Route path='/events/create-event' element={<ProtectedRoute requiredRole={['admin', 'host']}><EventFormWithPreview /></ProtectedRoute>} />
      <Route path='/events/:eventId/edit' element={<ProtectedRoute requiredRole={['admin', 'host']}><EditEvent /></ProtectedRoute>} />
      <Route path='/events/:eventId/attendees' element={<ProtectedRoute requiredRole={['admin', 'host']}><EventAttendeeList /></ProtectedRoute>} />
          <Route path='/events/:eventId/rsvp' element=
        {<ProtectedRoute><EventProvider><RSVPForm /></EventProvider></ProtectedRoute>
        } />
      <Route path='/invite/:shareCode' element={<InviteLanding />} />
    </Routes>
  )
}

export default AppRoutes;
