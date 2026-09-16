import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'
import ForgotPassword from '../pages/ForgotPassword'
import UserDashboard from '../pages/UserDashboard'
import HostDashboard from '../pages/HostDashboard'
import CreateEvent from '../pages/CreateEvent'
import EditEvent from '../pages/EditEvent'
import RSVPForm from '../components/rsvp/RSVPForm'
import { EventProvider } from '../context/EventContext'
import EventAttendeeList from '../components/events/EventAttendeeList'

function AppRoutes() {
  return (
    <Routes>

      <Route path='/' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path='/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/admin/users' element={<ProtectedRoute requiredRole='admin'><UserDashboard /></ProtectedRoute>} />
      <Route path='/dashboard' element={<ProtectedRoute requiredRole={['admin', 'host']}><HostDashboard /></ProtectedRoute>} />
      <Route path='/events/:id/edit' element={<ProtectedRoute requiredRole={['admin', 'host']}><EditEvent /></ProtectedRoute>} />
      <Route path='/rsvps/event/:eventId' element={<ProtectedRoute requiredRole={['admin', 'host']}><EventAttendeeList /></ProtectedRoute>}/>
      <Route path='/create-event' element={<CreateEvent />} />
      <Route path='/event/:eventId/rsvp' element=
        {<ProtectedRoute><EventProvider><RSVPForm /></EventProvider></ProtectedRoute>
        } />
    </Routes>
  )
}

export default AppRoutes;
