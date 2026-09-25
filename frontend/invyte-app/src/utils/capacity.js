// The backend requires a capacity of 1 or more on every event, so an event
// with no limit is stored with the largest Postgres integer instead of null.
export const NO_CAPACITY_LIMIT = 2147483647;

export function isUnlimitedCapacity(capacity) {
  return Number(capacity) === NO_CAPACITY_LIMIT;
}

// Returns an error message, or '' when the value is a whole number of 1 or more.
export function validateCapacity(value) {
  const text = String(value ?? '').trim();
  if (!text) return 'Maximum capacity is required.';
  if (!/^\d+$/.test(text) || Number(text) < 1) {
    return 'Enter a whole number of 1 or more.';
  }
  if (Number(text) >= NO_CAPACITY_LIMIT) return 'Enter a smaller number.';
  return '';
}
