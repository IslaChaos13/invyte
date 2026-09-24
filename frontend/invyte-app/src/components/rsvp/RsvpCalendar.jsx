import { useState, useMemo } from 'react';
import { formatTime } from '../../utils/dateTimeFormatters';
import Modal from '../common/Modal';
import { statusLabel, statusStyle } from './rsvpStatus';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseLocalDate(value) {
  if (!value) return new Date(NaN);
  const datePart = String(value).split('T')[0];
  const [year, month, day] = datePart.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const sameDay = (a, b) => !!a && !!b && dayKey(a) === dayKey(b);

export default function RsvpCalendar({ events = [], onSelectDate, selectedDate }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [detailEvent, setDetailEvent] = useState(null);

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const d = parseLocalDate(e.date);
      if (isNaN(d)) return;
      const key = dayKey(d);
      if (!map[key]) map[key] = [];
      map[key].push(e);
    });
    // Earliest start time first; events without a time go last
    Object.values(map).forEach((list) =>
      list.sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
    );
    return map;
  }, [events]);

  // Unique conflicting pairs, e.g. "Gala overlaps Dinner", for the list under the calendar.
  const conflictPairs = useMemo(() => {
    const byId = Object.fromEntries(events.map((e) => [e.id, e]));
    const seen = new Set();
    const pairs = [];
    events.forEach((e) => {
      (e.conflictsWith ?? []).forEach((other) => {
        const key = [e.id, other.id].sort().join('-');
        if (seen.has(key)) return;
        seen.add(key);
        pairs.push({ key, a: e, b: byId[other.id] ?? other });
      });
    });
    return pairs;
  }, [events]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const selected = selectedDate ? parseLocalDate(selectedDate) : null;

  // Full weeks: trailing days of the previous month and leading days of the next are included (dimmed).
  const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;
  const cells = Array.from({ length: totalCells }, (_, i) => new Date(year, month, i - startDay + 1));

  const monthHasEvents = events.some((e) => {
    const d = parseLocalDate(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const goPrev = () => setCursor(new Date(year, month - 1, 1));
  const goNext = () => setCursor(new Date(year, month + 1, 1));
  const goToday = () => setCursor(new Date(today.getFullYear(), today.getMonth(), 1));

  const handleClick = (date) => {
    if (date.getMonth() !== month) setCursor(new Date(date.getFullYear(), date.getMonth(), 1));
    if (sameDay(date, selected)) {
      onSelectDate?.(null); // clicking the selected day again clears the filter
    } else {
      onSelectDate?.(date);
    }
  };

  const eventLabel = (e) => {
    const time = e.time ? formatTime(e.time) : '';
    return `${time ? `${time} ` : ''}${e.title}`;
  };

  const selectedDayEvents = selected ? eventsByDay[dayKey(selected)] ?? [] : [];

  return (
    <div className="card-body">
      <div className="flex items-center justify-between mb-4">
        <button className="btn btn-sm btn-soft btn-primary" onClick={goPrev} aria-label="Previous month">
          &lt;
        </button>
        <div className="flex flex-col items-center">
          <h2 className="text-lg font-semibold text-primary">
            {MONTH_NAMES[month]} {year}
          </h2>
          <button className="btn btn-xs btn-ghost mt-1" onClick={goToday}>
            Today
          </button>
        </div>
        <button className="btn btn-sm btn-soft btn-primary" onClick={goNext} aria-label="Next month">
          &gt;
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-base-content/60 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((date) => {
          const inMonth = date.getMonth() === month;
          const isSelected = sameDay(date, selected);
          const dayEvents = eventsByDay[dayKey(date)] || [];
          const visibleEvents = dayEvents.slice(0, 2);
          const overflowCount = dayEvents.length - visibleEvents.length;
          const hasConflict = dayEvents.some((e) => (e.conflictsWith ?? []).length > 0);

          return (
            <div
              key={dayKey(date)}
              onClick={() => handleClick(date)}
              className={`min-h-[44px] sm:min-h-[84px] rounded-lg flex flex-col items-stretch p-1 text-left align-top cursor-pointer
                ${isSelected ? 'bg-primary text-primary-content' : 'hover:bg-base-200'}
                ${sameDay(date, today) && !isSelected ? 'border border-primary' : ''}
                ${inMonth ? '' : 'opacity-40'}
              `}
            >
              <button
                type="button"
                className="text-xs self-end pr-1 cursor-pointer"
                aria-label={date.toLocaleDateString()}
              >
                {date.getDate()}
              </button>

              {/* Mobile: dot or count only; tapping the day lists its events below the calendar */}
              {dayEvents.length > 0 && (
                <div className="sm:hidden flex justify-center mt-1">
                  {dayEvents.length === 1 ? (
                    <span className={`w-2 h-2 rounded-full ${hasConflict ? 'bg-error' : isSelected ? 'bg-primary-content' : 'bg-primary'}`} />
                  ) : (
                    <span className={`text-[10px] leading-none ${hasConflict ? 'text-error' : ''}`}>{dayEvents.length}</span>
                  )}
                </div>
              )}

              <div className="hidden sm:flex flex-col gap-0.5 mt-1 overflow-hidden">
                {visibleEvents.map((e) => {
                  const conflict = (e.conflictsWith ?? []).length > 0;
                  const tip = `${eventLabel(e)}${conflict ? ` (conflicts with ${e.conflictsWith.map((c) => c.title).join(', ')})` : ''}`;
                  return (
                    <button
                      type="button"
                      key={e.id}
                      className={`text-[10px] leading-tight rounded px-1 py-0.5 truncate text-left cursor-pointer
                        ${conflict
                          ? 'bg-error/15 text-error border border-error'
                          : isSelected ? 'bg-primary-content/20' : 'bg-primary/15 text-primary'}`}
                      title={tip}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setDetailEvent(e);
                      }}
                    >
                      {conflict ? '⚠️ ' : ''}{eventLabel(e)}
                    </button>
                  );
                })}
                {overflowCount > 0 && (
                  <div className={`text-[10px] leading-tight px-1 ${isSelected ? 'text-primary-content/80' : 'text-base-content/60'}`}>
                    +{overflowCount} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!monthHasEvents && (
        <p className="empty-message mt-4">You haven't RSVP'd to any events this month</p>
      )}

      {selected && selectedDayEvents.length > 0 && (
        <div className="sm:hidden mt-4 text-sm">
          <p className="font-semibold">{selected.toLocaleDateString()}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {selectedDayEvents.map((e) => (
              <li key={e.id}>
                <button type="button" className="text-left underline decoration-dotted" onClick={() => setDetailEvent(e)}>
                  {(e.conflictsWith ?? []).length > 0 ? '⚠️ ' : ''}{eventLabel(e)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {conflictPairs.length > 0 && (
        <div className="mt-4 text-sm">
          <p className="font-semibold text-error">⚠️ Conflicts</p>
          <ul className="mt-1 flex flex-col gap-1">
            {conflictPairs.map(({ key, a, b }) => (
              <li key={key}>
                <button
                  type="button"
                  className="text-left underline decoration-dotted"
                  onClick={() => onSelectDate?.(parseLocalDate(a.date))}
                >
                  {a.title} overlaps {b.title} ({parseLocalDate(a.date).toLocaleDateString()})
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal isOpen={!!detailEvent} onClose={() => setDetailEvent(null)} title={detailEvent?.title}>
        {detailEvent && (
          <div className="flex flex-col gap-1">
            <p className="event-detail">{parseLocalDate(detailEvent.date).toLocaleDateString()}</p>
            {detailEvent.time && (
              <p className="event-detail">
                {formatTime(detailEvent.time)}{detailEvent.endTime ? ` – ${formatTime(detailEvent.endTime)}` : ''}
              </p>
            )}
            {detailEvent.location && <p className="event-detail">{detailEvent.location}</p>}
            {detailEvent.status && (
              <p className="event-detail">
                <span className={`text-xs rounded-full px-2 py-0.5 capitalize ${statusStyle(detailEvent.status).chip}`}>
                  {statusStyle(detailEvent.status).icon} {statusLabel(detailEvent.status)}
                </span>
              </p>
            )}
            {detailEvent.confirmationNumber && (
              <p className="event-detail">Confirmation #: {detailEvent.confirmationNumber}</p>
            )}
            {(detailEvent.conflictsWith ?? []).length > 0 && (
              <p className="event-detail text-error">
                ⚠️ Conflicts with {detailEvent.conflictsWith.map((c) => c.title).join(', ')}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
