// Statuses match the backend: confirmed, maybe, declined (plus cancelled, set by the cancel endpoint).
export const STATUS_FILTERS = ['confirmed', 'maybe', 'declined'];

// Display labels for the stored status values. Use statusLabel() everywhere a status is shown.
export const STATUS_LABELS = {
  confirmed: 'Going',
  maybe: 'Maybe',
  declined: "Can't go",
  cancelled: 'Cancelled',
};

export function statusLabel(status) {
  return STATUS_LABELS[status] ?? status;
}

export const STATUS_STYLES = {
  confirmed: { icon: '✓', chip: 'bg-success/20 text-success border border-success' },
  maybe: { icon: '?', chip: 'bg-warning/10 text-warning border border-dashed border-warning italic' },
  declined: { icon: '✕', chip: 'bg-error/15 text-error border border-error' },
  cancelled: { icon: '–', chip: 'bg-base-300 text-base-content/50 border border-base-300 line-through' },
};

export function statusStyle(status) {
  return STATUS_STYLES[status] ?? STATUS_STYLES.cancelled;
}

// 'YYYY-MM-DD' or ISO string -> local midnight Date (avoids UTC day shifts).
export function parseLocalDate(value) {
  if (!value) return new Date(NaN);
  const [year, month, day] = String(value).split('T')[0].split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function dayKey(value) {
  const d = parseLocalDate(value);
  return isNaN(d) ? null : `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
