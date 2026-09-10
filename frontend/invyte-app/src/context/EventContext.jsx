import { createContext, useContext, useState, useCallback } from "react";

const BASE_URL = 'http://localhost:8000/api'

const EventContext = createContext(null);

export function EventProvider({ children }) {
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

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

  return(
    <EventContext.Provider value={{event, loading, error, fetchEvent}}>{children}</EventContext.Provider>
  );

}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used within an EventProvider')
    return ctx;
}
