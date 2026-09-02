import { useState, useMemo } from 'react';

export function useFilteredUsers(users) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;

    const term = searchTerm.toLowerCase();
    return users.filter(
      (user) => {
        const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.toLowerCase();
        return (
          fullName.includes(term) ||
          user.email?.toLowerCase().includes(term)
        );

      }

    );
  }, [users, searchTerm]);

  return { searchTerm, setSearchTerm, filteredUsers };
}