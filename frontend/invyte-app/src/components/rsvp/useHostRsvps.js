import { useCallback, useEffect, useState } from 'react';
import { BASE_URL } from '../../api/auth';

async function getJson(path, errorMessage) {
  const res = await fetch(`${BASE_URL}${path}`, { credentials: 'include' });
  if (!res.ok) throw new Error(errorMessage);
  return res.json();
}


export default function useHostRsvps() {
  const [rsvps, setRsvps] = useState([]);
  const [hostedEvents, setHostedEvents] = useState([]);
  const [myRsvps, setMyRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
    try {
      const [{ events }, mine] = await Promise.all([
        getJson('/events/mine', 'Failed to load hosted events'),
        getJson('/rsvps/me', 'Failed to load your RSVPs'),
      ]);

      const perEvent = await Promise.all(
        events.map(async (event) => {
          const data = await getJson(`/rsvps/event/${event.id}`, `Failed to load RSVPs for ${event.name}`);
          return data.rsvps.map((rsvp) => ({
            ...rsvp,
            event_name: event.name,
            event_date: event.event_date,
            start_time: event.start_time,
            location: event.location,
            has_meals: event.has_meals,
            meals: event.meals,
          }));
        })
      );

      setHostedEvents(events);
      setMyRsvps(mine.rsvps);
      setRsvps(perEvent.flat());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    }
    load();
  }, []);

  const updateRsvp = useCallback(async (id, changes) => {
    const res = await fetch(`${BASE_URL}/rsvps/${id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    if (!res.ok) throw new Error('Failed to update RSVP');
    const data = await res.json();
    setRsvps((prev) => prev.map((r) => (r.id === id ? { ...r, ...data.rsvp } : r)));
  }, []);

  const cancelRsvp = useCallback(async (id) => {
    const res = await fetch(`${BASE_URL}/rsvps/${id}/cancel`, {
      method: 'PATCH',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to cancel RSVP');
    setRsvps((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r)));
  }, []);

  return { rsvps, hostedEvents, myRsvps, loading, error, updateRsvp, cancelRsvp };
}
