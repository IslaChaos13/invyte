import { useState } from 'react';

export function useDeleteUser(onUserDelete) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const requestDelete = (user) => {
setDeleteError(null);
setPendingDelete(user);
  }

  const cancelDelete = () => setPendingDelete(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const userId = pendingDelete.id;

    setDeleteError(null);
    setDeletingId(userId);
    try {
      await onUserDelete?.(userId);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete user.');
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
    }
  };

  return { deletingId, deleteError, pendingDelete, requestDelete, cancelDelete, confirmDelete };
}