import { useAuth } from '../context/AuthContext';
import TopNavBar from '../layouts/TopNavBar';

export default function AppLayout({ children }) {
  const { user } = useAuth();

  return (
    <>
      <TopNavBar role={user?.role} />
      <div className='page-content'>
        {children}
      </div>
    </>
  )
}