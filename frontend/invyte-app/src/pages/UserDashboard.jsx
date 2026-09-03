import TopNavBar from "../layouts/TopNavBar";
import UserListTable from '../components/users/UserListTable'
import { useFilteredUsers } from "../components/users/useFilteredUsers";
import { RoleFilter } from "../components/common/RoleFilter";
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

export default function UserDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

   const {
    selectedRole,
    setSelectedRole,
    roles,
    filteredUsers,
  } = useFilteredUsers(users);


  useEffect(() => {
    fetch('http://localhost:8000/api/users', {
      credentials: 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch users');
        return res.json();
      })
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleUserUpdate = (updateUser) => {
    setUsers((prev) => prev.map((u) => (u.id === updateUser.id ? updateUser : u)));
  };

  const handleUserDelete = async (userId) => {
    const res = await fetch(`http://localhost:8000/api/users/${userId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to delete user');
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  if (loading) return <><TopNavBar role={user?.role} /><p>Loading users…</p></>;
  if (error) return <><TopNavBar role={user?.role} /><p>Error: {error}</p></>;

  return (
    <>

      <TopNavBar role={user?.role} />
      <div className='container mx-auto'>
     <RoleFilter 
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        roles={roles}
        />      
           <div className='divider'></div>
        <UserListTable users={filteredUsers} onUserUpdate={handleUserUpdate} onUserDelete={handleUserDelete} />
     
      </div>
    </>

  );
}