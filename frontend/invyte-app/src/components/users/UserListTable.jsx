import { useState } from 'react';
import FormField from '../common/FormField';
import { EditUser } from './EditUser';
import { useAuth } from '../../context/AuthContext';
import { useFilteredUsers } from './useFilteredUsers';
import { useDeleteUser } from './useDeleteUser';
import ChangePassword from '../auth/ChangePassword';
import Modal from '../common/Modal';

export default function UserListTable({ users, onUserUpdate, onUserDelete }) {
  const { user: currentUser, updateUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [editingUser, setEditingUser] = useState(null);
  const [userPassword, setUserPassword] = useState(null);
  const { searchTerm, setSearchTerm, filteredUsers } = useFilteredUsers(users);
  const { deletingId, deleteError, pendingDelete, requestDelete, cancelDelete, confirmDelete } = useDeleteUser(onUserDelete);

  return (
    <div className='bg-base-300 mx-auto max-w-10xl p-6 border rounded-box'>
      <FormField
        id='searchTerm'
        label='Search'
        type='text'
        value={searchTerm}
        placeholder='Search by name or email'
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {deleteError && <p className='text-error text-sm mt-2'>{deleteError}</p>}

      <div className='overflow-x-auto mt-4'>
        <table className='table table-zebra'>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              {isAdmin && <th className='text-right'>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} className='text-center text-base-content/60'>
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.rank}</td>
                  <td>{user.first_name} {user.last_name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : '—'}</td>

                  {isAdmin && (
                    <td className='text-right'>
                      <div className='flex justify-end gap-2'>
                        <button
                          type='button'
                          className='btn btn-sm btn-neutral'
                          onClick={() => setEditingUser(user)}
                        >
                          Edit
                        </button>

                        <button
                          type='button'
                          className='btn btn-sm btn-primary'
                          onClick={() => setUserPassword(user)}
                        >
                          Change Password
                        </button>

                        <button
                          type='button'
                          className='btn btn-sm btn-error'
                          disabled={deletingId === user.id}
                          onClick={() => { console.log(user); requestDelete(user) }}
                        >
                          {deletingId === user.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!userPassword} onClose={() => setUserPassword(null)} title="Change Password">
        {userPassword && (
          <ChangePassword
            key={userPassword?.id}
            user={userPassword}
            onClose={() => setUserPassword(null)}
            onPasswordChanged={() => setUserPassword(null)}
          />
        )}
      </Modal>

      <Modal isOpen={isAdmin && !!editingUser} onClose={() => setEditingUser(null)} title="Edit User">
        {editingUser && (
          <EditUser
            user={editingUser}
            onUserUpdated={(updated) => {
              onUserUpdate?.(updated);
              setEditingUser(null);
            }}
            onClose={() => setEditingUser(null)}
          />
        )}
      </Modal>

      <Modal isOpen={!!pendingDelete} onClose={cancelDelete} title="Delete user?">
        {pendingDelete && (
          <>
            <p className='py-2'>
              Are you sure you want to delete{' '}
              <span className='font-medium'>
                {pendingDelete.first_name} {pendingDelete.last_name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className='modal-actions flex justify-center gap-4 mt-4'>
              <button type='button' className='btn' onClick={cancelDelete}>
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-error'
                disabled={deletingId === pendingDelete.id}
                onClick={confirmDelete}
              >
                {deletingId === pendingDelete.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}