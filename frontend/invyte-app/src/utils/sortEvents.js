import { parseLocalDate } from '../components/rsvp/rsvpStatus';

export function startsAt(item) {
  const d = parseLocalDate(item.event_date);
  if (isNaN(d)) return NaN;
  if (item.start_time) {
    const [h, m] = item.start_time.split(':');
    d.setHours(Number(h), Number(m), 0, 0);
  }
  return d.getTime();
}

// Upcoming events first (soonest to latest), then past events (most recent first).
export function sortUpcomingFirst(list) {
  const now = Date.now();
  return [...list].sort((a, b) => {
    const aUp = startsAt(a) >= now;
    const bUp = startsAt(b) >= now;
    if (aUp !== bUp) return aUp ? -1 : 1;
    return aUp ? startsAt(a) - startsAt(b) : startsAt(b) - startsAt(a);
  });
}
