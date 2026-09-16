import { useState } from 'react';
import { Link } from 'react-router-dom';

function EventRolodex({ title, events, emptyText, loading, error, renderDetails }) {
  const [start, setStart] = useState(0);
  const count = events.length;
  const visibleCount = Math.min(3, count);

  function showPrev() {
    if (count === 0) return;
    setStart((start - 1 + count) % count);
  }

  function showNext() {
    if (count === 0) return;
    setStart((start + 1) % count);
  }

  const visibleEvents = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleEvents.push(events[(start + i) % count]);
  }

  let body;
  if (loading) {
    body = <p className="empty-message">Loading events...</p>;
  } else if (error) {
    body = <p className="empty-message">{error}</p>;
  } else if (visibleEvents.length === 0) {
    body = <p className="empty-message">{emptyText}</p>;
  } else {
    body = (
      <div className="rolodex">
        <button className="arrow-btn" onClick={showPrev}>‹</button>

        <div className="event-row">
          {visibleEvents.map((event) => (
            <div className="event-card" key={event.id ?? event.name}>
              <div className="event-image"></div>
              <div className="event-info">
                <h3 className="event-name">{event.event_name}</h3>
                {renderDetails(event)}
              </div>
            </div>
          ))}
        </div>

        <button className="arrow-btn" onClick={showNext}>›</button>
      </div>
    );
  }

  return (
    <section className="event-rolodex-section">
      {title && <h2>{title}</h2>}
      {body}
    </section>
  );
}

export default EventRolodex;