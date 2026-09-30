  const formatDate = (isoString) =>
    new Date(isoString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

const formatTime = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

function formatFormalDate(dateStr) {
  if (!dateStr) return null;
  const datePart = dateStr.split("T")[0]; // normalizes "2026-09-18T00:00:00.000Z" -> "2026-09-18"
  const d = new Date(`${datePart}T00:00:00`);
  if (isNaN(d.getTime())) return null;
  const weekday = d.toLocaleDateString(undefined, { weekday: "long" });
  const month = d.toLocaleDateString(undefined, { month: "long" });
  const day = d.getDate();
  return `${weekday}, the ${day}${getOrdinalSuffix(day)} of ${month}`;
}
 
function getOrdinalSuffix(day) {
  if (day % 10 === 1 && day !== 11) return "st";
  if (day % 10 === 2 && day !== 12) return "nd";
  if (day % 10 === 3 && day !== 13) return "rd";
  return "th";
}


const formatDateTime = (isoString) =>
  isoString
    ? new Date(isoString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

// Formats a start/end date pair for display. `isRange` is false for a
// single-day event (only `start` is set), so callers can render one line
// for a single day and separate "starts"/"ends" lines when they differ.
function getFormalDateParts(startDateStr, endDateStr) {
  const start = formatFormalDate(startDateStr);

  if (!endDateStr) return { isRange: false, start, end: null };

  const startDatePart = startDateStr?.split("T")[0];
  const endDatePart = endDateStr.split("T")[0];
  if (!startDatePart || startDatePart === endDatePart) {
    return { isRange: false, start, end: null };
  }

  return { isRange: true, start, end: formatFormalDate(endDateStr) };
}

// The short zone label (e.g. "CDT") for a given calendar date in an IANA
// timezone. Anchored at midday to avoid ambiguity on DST transition days.
function getTimezoneAbbreviation(dateStr, timezone) {
  if (!dateStr || !timezone) return '';
  const datePart = dateStr.split("T")[0];
  const date = new Date(`${datePart}T12:00:00`);
  if (isNaN(date.getTime())) return '';

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value || '';
  } catch {
    return '';
  }
}

// Converts a wall-clock date + time as observed in `timezone` into the
// equivalent UTC Date, using only Intl (no date library).
function zonedTimeToUtc(dateStr, timeStr, timezone) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const asUTC = Date.UTC(year, month - 1, day, hour, minute);

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
    .formatToParts(new Date(asUTC))
    .reduce((acc, part) => {
      if (part.type !== 'literal') acc[part.type] = part.value;
      return acc;
    }, {});

  const asIfUtcInZone = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return new Date(asUTC - (asIfUtcInZone - asUTC));
}

export {
  formatDate,
  formatTime,
  formatFormalDate,
  getFormalDateParts,
  formatDateTime,
  getTimezoneAbbreviation,
  zonedTimeToUtc,
}