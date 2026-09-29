import { createContext, useContext, useState, useCallback } from "react";
import { BASE_URL } from "../api/auth";

const EventContext = createContext(null);

export function EventProvider({ children }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [rsvps, setRsvps] = useState([]);
  const [rsvpsLoading, setRsvpsLoading] = useState(false);
  const [rsvpsError, setRsvpsError] = useState(null);

  const [eventRsvps, setEventRsvps] = useState([]);
  const [eventRsvpsLoading, setEventRsvpsLoading] = useState(false);
  const [eventRsvpsError, setEventRsvpsError] = useState(null);

  const fetchEvent = useCallback(async (eventId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/events/${eventId}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch event');
      const data = await res.json();
      setEvent(data.event);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRsvps = useCallback(async () => {
    setRsvpsLoading(true);
    setRsvpsError(null);
    try {
      const res = await fetch(`${BASE_URL}/rsvps/me`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch RSVPs');

      const data = await res.json();

      const eventIds = [...new Set(data.rsvps.map((rsvp) => rsvp.event_id))];

      const eventResults = await Promise.all(
        eventIds.map(async (eventId) => {
          const eventRes = await fetch(`${BASE_URL}/events/${eventId}`, {
            credentials: 'include',
          });
          if (!eventRes.ok) return [eventId, null];
          const eventData = await eventRes.json();
          return [eventId, eventData.event];
        })
      );

      const eventsById = Object.fromEntries(eventResults);

      const enrichedRsvps = data.rsvps.map((rsvp) => {
        const event = eventsById[rsvp.event_id];
        return {
          ...rsvp,
          event_name: event?.name ?? 'Unknown event',
          event_date: event?.event_date ?? '',
          start_time: event?.start_time ?? '',
          end_time: event?.end_time ?? '',
          location: event?.location ?? '',
          description: event?.description ?? rsvp.description ?? '',
          has_meals: event?.has_meals ?? false,
          meals: event?.meals ?? [],

        };
      });


      setRsvps(enrichedRsvps);
    } catch (err) {
      setRsvpsError(err.message);
    } finally {
      setRsvpsLoading(false);
    }
  }, []);

  const fetchEventRsvps = useCallback(async (eventId) => {
    setEventRsvpsLoading(true);
    setEventRsvpsError(null);
    try {
      const res = await fetch(`${BASE_URL}/rsvps/event/${eventId}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error("Failed to fetch event's RSVP list.")
      const data = await res.json();
      setEventRsvps(data.rsvps);
    } catch (err) {
      setEventRsvpsError(err.message);
    } finally {
      setEventRsvpsLoading(false);
    }

  }, [])

  const updateRsvp = useCallback(async (id, changes) => {
    setRsvpsLoading(true);
    setRsvpsError(null);

    try {
      const res = await fetch(`${BASE_URL}/rsvps/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });

      if (!res.ok) throw new Error('Failed to update RSVP');
      const data = await res.json();

      setRsvps((prev) => prev.map((rsvp) => (rsvp.id === id ? { ...rsvp, ...data.rsvp } : rsvp))
      );
      // Keep the host's attendee list (and its meal counts) current without a reload.
      setEventRsvps((prev) => prev.map((rsvp) => (rsvp.id === id ? { ...rsvp, ...data.rsvp } : rsvp)));

      return data.rsvp
    } catch (err) {
      setRsvpsError(err.message);
      throw err;
    } finally {
      setRsvpsLoading(false)
    }
  }, []);



  const cancelRsvp = useCallback(async (id) => {
    setRsvpsLoading(true);
    setRsvpsError(null);

    try {
      const res = await fetch(`${BASE_URL}/rsvps/${id}/cancel`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Failed to cancel RSVP');

      setRsvps((prev) => prev.filter((rsvp) => rsvp.id !== id));
    } catch (err) {
      setRsvpsError(err.message);
      throw err;
    } finally {
      setRsvpsLoading(false);
    }
  }, []);

  return (
    <EventContext.Provider
      value={{
        event, loading, error, fetchEvent, fetchEventRsvps,
        rsvps, rsvpsLoading, rsvpsError, fetchRsvps, updateRsvp, cancelRsvp,
        eventRsvps, eventRsvpsLoading, eventRsvpsError
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used within an EventProvider')
  return ctx;
}