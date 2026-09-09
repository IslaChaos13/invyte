import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'
import ForgotPassword from '../pages/ForgotPassword'
import UserDashboard from '../pages/UserDashboard'
import HostDashboard from '../pages/HostDashboard'
import CreateEvent from '../pages/CreateEvent'
import RSVPForm from '../components/rsvp/RSVPForm'




function AppRoutes() {
  return (
    <Routes>


      <Route path='/' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path= '/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />

      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/admin/users' element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
      <Route path='/dashboard' element={<HostDashboard />} />
      <Route path='/create-event' element={<CreateEvent />} />
      <Route path='/events/:eventId/rsvp' element={<RSVPForm />}/>



    </Routes>
  )
}

export default AppRoutes;