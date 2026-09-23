import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

function getInitials(name) {
	return name
		.split(" ")
		.filter(Boolean)
		.map((word) => word[0])
		.join("")
		.toUpperCase();
}

export default function EventCalendar({ isOpen, onClose, hostedEvents, rsvpEvents, userId }) {
	const navigate = useNavigate();
	const [monthDate, setMonthDate] = useState(new Date());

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

	function openEvent(event) {
		if (event.kind === "Hosted") {
			navigate(`/events/${event.id}/attendees`);
		} else {
			navigate(`/users/${userId}`);
		}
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
						{days.map((day, i) => {
							if (!day) return <div className="calendar-day" key={i} />;

							const dayEvents = eventsOnDay(day);
							const visibleEvents = dayEvents.slice(0, 2);
							const overflowCount = dayEvents.length - visibleEvents.length;

							return (
								<div
									className={`calendar-day${dayEvents.length ? " calendar-day-has-event" : ""}`}
									key={i}
								>
									<span className="calendar-day-number">{day.getDate()}</span>
									{dayEvents.length > 0 && <span className="calendar-day-dot"></span>}
									<div className="calendar-day-initials">
										{visibleEvents.map((event) => (
											<span
												className="calendar-day-chip"
												key={`${event.kind}-${event.id}`}
												title={event.name}
											>
												{getInitials(event.name)}
											</span>
										))}
										{overflowCount > 0 && (
											<span className="calendar-day-chip">+{overflowCount}</span>
										)}
									</div>
								</div>
							);
						})}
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
							onClick={() => openEvent(event)}
						>
							<span className="calendar-event-label">{event.kind}</span>
							<span>{event.name}</span>
						</button>
					))}
				</div>
			</div>
		</Modal>
	);
}
