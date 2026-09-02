import TopNavBar from "../layouts/TopNavBar";
import FilterUsers from "../components/users/FilterUsers";
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

export default function UserDashboard() {
  const { user, updateUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const handleUserDelete = (userId) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  if (loading) return <><TopNavBar role={user?.role} /><p>Loading users…</p></>;
  if (error) return <><TopNavBar role={user?.role} /><p>Error: {error}</p></>;

  return (
    <>
      <TopNavBar role={user?.role} />
      <FilterUsers users={users} onUserUpdate={handleUserUpdate} onUserDelete={handleUserDelete} />
    </>
  );
}