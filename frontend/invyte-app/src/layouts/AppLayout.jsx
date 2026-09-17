import { useAuth } from '../context/AuthContext';
import TopNavBar from '../layouts/TopNavBar';
import SideBar from '../layouts/Sidebar';

export default function AppLayout({ children, showSidebar = false }) {
  const { user } = useAuth();

  return (
    <>
      <TopNavBar role={user?.role} />
      {showSidebar && <SideBar role={user?.role} />}
      <div className={showSidebar ? 'app-main' : 'page-content'}>
        {children}
      </div>
    </>
  )
}