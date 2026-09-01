import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import InvytePortal from '../pages/InvytePortal'
import Register from '../pages/Register'
import UserProfile from '../pages/UserProfile'


function AppRoutes() {
  return (
    <Routes>


      <Route path='/' element={<InvytePortal />} />
      <Route path='/register' element={<Register />} />
      <Route path= '/:id' element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />



    </Routes>
  )
}

export default AppRoutes;