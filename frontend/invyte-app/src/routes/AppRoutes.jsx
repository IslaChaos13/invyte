import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'
import ForgotPassword from '../pages/ForgotPassword'


function AppRoutes() {
  return (
    <Routes>


      <Route path='/' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path= '/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
      <Route path='/forgot-password' element={<ForgotPassword />} />



    </Routes>
  )
}

export default AppRoutes;