import AppLayout from '../layouts/AppLayout';
import UserListTable from '../components/users/UserListTable'
import { useFilteredUsers } from "../components/users/useFilteredUsers";
import { RoleFilter } from "../components/common/RoleFilter";
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import Register from './Register';

export default function UserDashboard() {
  const { user, updateUser: updateAuthUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateAccount, setShowCreateAccount] = useState(false);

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

 const handleUserUpdate = (updatedUser) => {
  setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

  if (user?.id === updatedUser.id) {
    updateAuthUser(updatedUser);
  }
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

    const handleUserCreated = (newUser) => {
    setUsers((prev) => [...prev, newUser]);
    setSelectedRole('All')
    setShowCreateAccount(false);
  };

if (loading) return <AppLayout showSidebar><p>Loading users…</p></AppLayout>;
if (error) return <AppLayout showSidebar><p>Error: {error}</p></AppLayout>;

  return (
    <>
      <AppLayout showSidebar>
      
      <div className='container mx-auto pl-8'>

        <div className='flex justify-between item-center mb-4 p-4'>
          <button
            type='button'
            className='btn btn-primary'
            onClick={() => setShowCreateAccount(true)}>Create Account</button>

          <RoleFilter
            selectedRole={selectedRole}
            setSelectedRole={setSelectedRole}
            roles={roles}
          />

        </div>

        <div className='divider'></div>
        <UserListTable users={filteredUsers} onUserUpdate={handleUserUpdate} onUserDelete={handleUserDelete}/>

      </div>

      {showCreateAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg bg-base-100 shadow-xl p-6">

            <button
              type="button"
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
              onClick={() => setShowCreateAccount(false)}
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-center mb-4">
              Create Account
            </h2>

            <Register
              onClose={() => setShowCreateAccount(false)}
              onSuccess={handleUserCreated}

              
            />
  

          </div>
        </div>
        
      )}
</AppLayout>
    </>

  );
}