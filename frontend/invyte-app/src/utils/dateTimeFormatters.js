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

export { formatDate, formatTime, formatFormalDate, formatDateTime }