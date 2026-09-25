import { parseLocalDate } from './rsvpStatus';

const DEFAULT_DURATION_MS = 60 * 60 * 1000; // assumed length when an event has no usable end time

function toMs(dateStr, timeStr) {
  const d = parseLocalDate(dateStr);
  if (isNaN(d)) return NaN;
  if (timeStr) {
    const [hours, minutes] = timeStr.split(':');
    d.setHours(Number(hours), Number(minutes), 0, 0);
  }
  return d.getTime();
}

// Finds RSVPs (confirmed or maybe) to different events whose time ranges overlap.
// Returns { [rsvpId]: [{ id, title }] } listing what each RSVP conflicts with.
export function findConflicts(rsvps) {
  const active = rsvps
    .filter((r) => (r.status === 'confirmed' || r.status === 'maybe') && r.start_time)
    .map((r) => {
      const start = toMs(r.event_date, r.start_time);
      let end = r.end_time ? toMs(r.event_date, r.end_time) : NaN;
      if (isNaN(end) || end <= start) end = start + DEFAULT_DURATION_MS;
      return { r, start, end };
    })
    .filter((x) => !isNaN(x.start));

  const conflicts = {};
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i];
      const b = active[j];
      if (a.r.event_id === b.r.event_id) continue;
      if (a.start < b.end && b.start < a.end) {
        (conflicts[a.r.id] ||= []).push({ id: b.r.id, title: b.r.event_name });
        (conflicts[b.r.id] ||= []).push({ id: a.r.id, title: a.r.event_name });
      }
    }
  }
  return conflicts;
}
