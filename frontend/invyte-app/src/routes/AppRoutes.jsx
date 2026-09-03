import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'
import ForgotPassword from '../pages/ForgotPassword'
import UserDashboard from '../pages/UserDashboard'



function AppRoutes() {
  return (
    <Routes>


      <Route path='/' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path= '/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/admin/users' element={<UserDashboard />} />



    </Routes>
  )
}

export default AppRoutes;