import { useState } from 'react';

export function useDeleteUser(onUserDelete) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const handleDelete = async (userId) => {
    setDeleteError(null);
    setDeletingId(userId);
    try {
      await onUserDelete?.(userId);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete user.');
    } finally {
      setDeletingId(null);
    }
  };

  return { deletingId, deleteError, handleDelete };
}