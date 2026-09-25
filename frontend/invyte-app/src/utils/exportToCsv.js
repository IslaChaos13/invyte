import { statusLabel } from '../components/rsvp/rsvpStatus';

export function exportToCsv(data, fileName = 'export.csv') {
  const headers = ['Name', 'Email', 'Meal Preference', 'Status', 'Response Date', 'Last Updated'];

  const rows = data.map((rsvp) => [
    rsvp.user_name ?? rsvp.name ?? `User ${rsvp.user_id}`,
    rsvp.email,
    rsvp.meal_preference ?? '-',
    statusLabel(rsvp.status),
    rsvp.created_at,
    rsvp.updated_at,
  ]);

  const escapeCell = (value) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}