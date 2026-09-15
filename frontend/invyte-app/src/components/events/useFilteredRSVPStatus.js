import { useState, useMemo } from 'react';

export function useFilteredRSVPStatus(rsvps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const STATUS_OPT = ['going', 'maybe', "can't go"];

  const filteredRsvps = useMemo(() => {
    const term = searchTerm.toLowerCase();

    return rsvps.filter((rsvp) => {
      const fullName = `${rsvp.name}`.toLowerCase();

      const matchesSearch = !term ||
        fullName.includes(term) ||
        rsvp.email?.toLowerCase().includes(term);

      const matchesStatus = selectedStatus === 'All' || rsvp.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [rsvps, searchTerm, selectedStatus]);

  return {
    searchTerm,
    setSearchTerm,
    selectedStatus,
    setSelectedStatus,
    STATUS_OPT,
    filteredRsvps,
  };
}