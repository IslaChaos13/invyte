import { useState } from "react";
import Modal from "../common/Modal";

function mergeEvents(hostedEvents, rsvpEvents) {
	const map = new Map();

	hostedEvents.forEach((event) => {
		map.set(event.id, {
			id: event.id,
			name: event.name,
			date: event.event_date,
			time: event.start_time,
			location: event.location,
			kind: "Hosted",
		});
	});

	rsvpEvents.forEach((rsvp) => {
		if (map.has(rsvp.event_id)) return;
		map.set(rsvp.event_id, {
			id: rsvp.event_id,
			name: rsvp.event_name,
			date: rsvp.event_date,
			time: rsvp.start_time,
			location: rsvp.location,
			kind: "RSVP",
		});
	});

	return [...map.values()];
}

function getMonthDays(monthDate) {
	const year = monthDate.getFullYear();
	const month = monthDate.getMonth();
	const firstDay = new Date(year, month, 1);
	const daysInMonth = new Date(year, month + 1, 0).getDate();

	const days = [];
	for (let i = 0; i < firstDay.getDay(); i++) {
		days.push(null);
	}
	for (let day = 1; day <= daysInMonth; day++) {
		days.push(new Date(year, month, day));
	}
	return days;
}

function sameDay(a, b) {
	return (
		a.getFullYear() === b.getFullYear() &&
		a.getMonth() === b.getMonth() &&
		a.getDate() === b.getDate()
	);
}

export default function EventCalendar({ isOpen, onClose, hostedEvents, rsvpEvents }) {
	const [monthDate, setMonthDate] = useState(new Date());
	const [selectedEvent, setSelectedEvent] = useState(null);

	const events = mergeEvents(hostedEvents, rsvpEvents);
	const days = getMonthDays(monthDate);

	function eventsOnDay(day) {
		if (!day) return [];
		return events.filter((event) => sameDay(new Date(event.date), day));
	}

	function prevMonth() {
		setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1));
	}

	function nextMonth() {
		setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1));
	}

	const monthLabel = monthDate.toLocaleDateString("en-US", {
		month: "long",
		year: "numeric",
	});

	const sortedEvents = [...events].sort(
		(a, b) => new Date(a.date) - new Date(b.date),
	);

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="Calendar">
			<div className="calendar-layout">
				<div className="calendar-main">
					<div className="calendar-header">
						<button type="button" onClick={prevMonth}>
							‹
						</button>
						<span>{monthLabel}</span>
						<button type="button" onClick={nextMonth}>
							›
						</button>
					</div>

					<div className="calendar-grid">
						{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
							<div className="calendar-weekday" key={day}>
								{day}
							</div>
						))}
						{days.map((day, i) => (
							<div
								className={`calendar-day${day && eventsOnDay(day).length ? " calendar-day-has-event" : ""}`}
								key={i}
							>
								{day && day.getDate()}
							</div>
						))}
					</div>
				</div>

				<div className="calendar-sidebar">
					{sortedEvents.length === 0 && (
						<p className="empty-message">No events yet</p>
					)}

					{sortedEvents.map((event) => (
						<button
							type="button"
							className="calendar-event-item"
							key={`${event.kind}-${event.id}`}
							onClick={() => setSelectedEvent(event)}
						>
							<span className="calendar-event-label">{event.kind}</span>
							<span>{event.name}</span>
						</button>
					))}

					{selectedEvent && (
						<div className="calendar-event-details">
							<h3>{selectedEvent.name}</h3>
							<p>{selectedEvent.date}</p>
							<p>{selectedEvent.time}</p>
							<p>{selectedEvent.location}</p>
							<p>{selectedEvent.kind}</p>
						</div>
					)}
				</div>
			</div>
		</Modal>
	);
}
