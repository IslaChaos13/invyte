import { useState, useMemo } from 'react';
import { STATUS_FILTERS } from '../rsvp/rsvpStatus';

export function useFilteredRSVPStatus(rsvps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const STATUS_OPT = STATUS_FILTERS;

  const filteredRsvps = useMemo(() => {
    const term = searchTerm.toLowerCase();

    return rsvps.filter((rsvp) => {
      const fullName = `${rsvp.name}`.toLowerCase();

      const matchesSearch = !term ||
        fullName.includes(term) ||
        rsvp.email?.toLowerCase().includes(term);

      const matchesStatus = selectedStatus === 'All'
        || rsvp.status === selectedStatus
        // "Can't go" also covers cancelled RSVPs.
        || (selectedStatus === 'declined' && rsvp.status === 'cancelled');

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