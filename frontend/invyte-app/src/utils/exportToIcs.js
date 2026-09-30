import { zonedTimeToUtc } from './dateTimeFormatters';

export function exportToIcs(event, fileName = 'event.ics') {

  function formatDateForIcs(dateObject) {
    const isoString = dateObject.toISOString();
    const withoutMilliseconds = isoString.split('.')[0]; 
    const noSpecialCharacters = withoutMilliseconds.replace(/-/g, '').replace(/:/g, '');
    return noSpecialCharacters + 'Z'; 
  }

  function escapeText(text) {
    if (!text) {
      return '';
    }
    let safeText = text;
    safeText = safeText.replace(/\\/g, '\\\\');
    safeText = safeText.replace(/,/g, '\\,');
    safeText = safeText.replace(/;/g, '\\;');
    safeText = safeText.replace(/\n/g, '\\n');
    return safeText;
  }


  const startDatePart = event.event_date.split('T')[0];
  const endDatePart = (event.end_date || event.event_date).split('T')[0];
  const startTimeText = event.start_time;
  const timezone = event.timezone;

  const startDate = timezone
    ? zonedTimeToUtc(startDatePart, startTimeText, timezone)
    : new Date(startDatePart + 'T' + startTimeText);

  if (isNaN(startDate.getTime())) {
    throw new Error('Could not read the start date/time for this event: ' + startDatePart + 'T' + startTimeText);
  }

  let endDate;
  if (event.end_time) {
    endDate = timezone
      ? zonedTimeToUtc(endDatePart, event.end_time, timezone)
      : new Date(endDatePart + 'T' + event.end_time);
  } else {
    const oneHourInMilliseconds = 60 * 60 * 1000;
    endDate = new Date(startDate.getTime() + oneHourInMilliseconds);
  }

  const startFormatted = formatDateForIcs(startDate);
  const endFormatted = formatDateForIcs(endDate);
  const rightNowFormatted = formatDateForIcs(new Date());

  const lines = [];
  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//YourApp//EventExport//EN');
  lines.push('BEGIN:VEVENT');
  lines.push('UID:' + (event.id || Date.now()) + '@yourapp.com');
  lines.push('DTSTAMP:' + rightNowFormatted);
  lines.push('DTSTART:' + startFormatted);
  lines.push('DTEND:' + endFormatted);
  lines.push('SUMMARY:' + escapeText(event.name));
  lines.push('DESCRIPTION:' + escapeText(event.description));
  lines.push('LOCATION:' + escapeText(event.location));
  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  const icsContent = lines.join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}