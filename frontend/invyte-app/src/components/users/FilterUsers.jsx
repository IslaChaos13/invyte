import { useState } from 'react';
import FormField from '../common/FormField';
import { EditUser } from '../users/EditUser';
import { useFilteredUsers } from './useFilteredUsers' 
import { useDeleteUser } from './useDeleteUser'       
import UserListItem from './UserListItem'         
import { useAuth } from '../../context/AuthContext'


export default function FilterUsers({ users, onUserUpdate, onUserDelete }) {
  const { user: currentUser } = useAuth('');
  const isAdmin = currentUser?.role === 'admin';

  const [editingUser, setEditingUser] = useState(null);
  const { searchTerm, setSearchTerm, filteredUsers } = useFilteredUsers(users);
  const { deletingId, deleteError, handleDelete } = useDeleteUser(onUserDelete);

  return (
    <div className='container mx-auto max-w-10xl p-6 border rounded-box'>
      <form onSubmit={(e) => e.preventDefault()}>
        <FormField
          id='searchTerm'
          label='Search'
          type='text'
          value={searchTerm}
          placeholder='Search by name or email'
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {deleteError && <p className='text-error text-sm mt-2'>{deleteError}</p>}

        <ul className='list bg-base-100 rounded-box shadow-md'>
          {filteredUsers.map((user) => (
            <UserListItem
              key={user.id}
              user={user}
              isAdmin={isAdmin}
              isDeleting={deletingId === user.id}
              onEdit={setEditingUser}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      </form>

      {isAdmin && editingUser && (
        <EditUser
          user={editingUser}
          onUserUpdated={(updated) => {
            onUserUpdate?.(updated);
            setEditingUser(null);
          }}
          onClose={() => setEditingUser(null)}
        />
      )}
    </div>
  );
}