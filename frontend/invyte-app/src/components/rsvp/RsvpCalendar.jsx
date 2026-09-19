import { useState, useMemo } from 'react';
import { formatTime } from '../../utils/dateTimeFormatters';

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

export default function RsvpCalendar({ events = [], onSelectDate, selectedDate }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const d = parseLocalDate(e.date);
      if (isNaN(d)) return;
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(e);
    });
    // Sort each day's events chronologically by their combined date+time
    Object.values(map).forEach((list) =>
      list.sort((a, b) => new Date(a.date) - new Date(b.date))
    );
    return map;
  }, [events]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const isSelected = (day) => {
    if (!selectedDate) return false;
    const d = parseLocalDate(selectedDate);
    return day === d.getDate() && month === d.getMonth() && year === d.getFullYear();
  };

  const cells = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);

  const goPrev = () => setCursor(new Date(year, month - 1, 1));
  const goNext = () => setCursor(new Date(year, month + 1, 1));
  const goToday = () => setCursor(new Date(today.getFullYear(), today.getMonth(), 1));

  const handleClick = (day) => {
    if (!day) return;
    const date = new Date(year, month, day);
    if (isSelected(day)) {
      onSelectDate?.(null); // clicking the selected day again clears the filter
    } else {
      onSelectDate?.(date);
    }
  };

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
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} className="min-h-[84px]" />;
          const key = `${year}-${month}-${day}`;
          const dayEvents = eventsByDay[key] || [];
          const visibleEvents = dayEvents.slice(0, 2);
          const overflowCount = dayEvents.length - visibleEvents.length;

          return (
            <button
              key={idx}
              onClick={() => handleClick(day)}
              className={`min-h-[84px] rounded-lg flex flex-col items-stretch p-1 text-left align-top
                ${isSelected(day) ? 'bg-primary text-primary-content' : 'hover:bg-base-200'}
                ${isToday(day) && !isSelected(day) ? 'border border-primary' : ''}
              `}
            >
              <span className="text-xs self-end pr-1">{day}</span>

              <div className="flex flex-col gap-0.5 mt-1 overflow-hidden">
                {visibleEvents.map((e) => {
                  const time = e.time ? formatTime(e.time) : '';
                  return (
                    <div
                      key={e.id}
                      className={`text-[10px] leading-tight rounded px-1 py-0.5 truncate
                        ${isSelected(day) ? 'bg-primary-content/20' : 'bg-primary/15 text-primary'}`}
                      title={time ? `${time} — ${e.title}` : e.title}
                    >
                      {time ? `${time} ` : ''}{e.title}
                    </div>
                  );
                })}
                {overflowCount > 0 && (
                  <div className={`text-[10px] leading-tight px-1 ${isSelected(day) ? 'text-primary-content/80' : 'text-base-content/60'}`}>
                    +{overflowCount} more
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}