export default function UserListItem({ user, isAdmin, isDeleting, onEdit, onDelete }) {
  return (
    <li className='list-row flex items-center justify-between'>
      <div>
        <div className='font-medium'>{user.first_name} {user.last_name}</div>
        <div className='text-sm text-base-content/60'>{user.email}</div>
      </div>

      {isAdmin && (
        <div className='flex gap-2'>
          <button
            type='button'
            className='btn btn-sm btn-ghost'
            onClick={() => onEdit(user)}
          >
            Edit
          </button>
          <button
            type='button'
            className='btn btn-sm btn-error'
            disabled={isDeleting}
            onClick={() => onDelete(user.id)}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      )}
    </li>
  );
}