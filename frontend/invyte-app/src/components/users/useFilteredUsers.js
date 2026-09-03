import { useState, useMemo } from 'react';

export function useFilteredUsers(users) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All')

  const roles = ['admin', 'host', 'user']

  const filteredUsers = useMemo(() => {
  
    const term = searchTerm.toLowerCase();
    return users.filter(
      (user) => {
        const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.toLowerCase();

        const matchesSearch = !term || 
          fullName.includes(term) || 
          user.email?.toLowerCase().includes(term)

          const roleFilter = selectedRole === 'All' || user.role === selectedRole;

        return (
          matchesSearch && roleFilter
        );

      }

    );
  }, [users, searchTerm, selectedRole]);


  return { searchTerm, setSearchTerm, selectedRole, setSelectedRole, roles, filteredUsers };
}