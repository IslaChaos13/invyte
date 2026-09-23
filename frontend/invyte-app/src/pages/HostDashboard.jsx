import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import { useAuth } from '../context/AuthContext'
import { formatDate, formatTime } from "../utils/dateTimeFormatters";
import other from '../assets/other.png'
import AppLayout from "../layouts/AppLayout";
import EventCalendar from "../components/events/EventCalendar";

function matchesSearch(event, search) {
	const query = search.trim().toLowerCase();
	if (!query) return true;
	const fields = [
		event.name,
		event.event_name,
		event.description,
		event.location,
		event.share_code,
		event.confirmation_number,
		event.status,
	];
	return fields.some((field) => field && field.toLowerCase().includes(query));
}

function EventRolodex({ title, events, emptyText, loading, error, kind }) {
	const [start, setStart] = useState(0);
	const visibleCount = Math.min(3, events.length);

	function showPrev() {
		setStart((start - 1 + events.length) % events.length);
	}

	function showNext() {
		setStart((start + 1) % events.length);
	}

	const visibleEvents = [];
	for (let i = 0; i < visibleCount; i++) {
		visibleEvents.push(events[(start + i) % events.length]);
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
						<div className="event-card" key={event.id}>
							<div className="event-image"><img src={other} alt='Other' /></div>
							<div className="event-info">
								{kind === "hosting" ? (
									<>
										<h3 className="event-name">{event.name}</h3>
										{event.host && (
											<p className="event-host">
												Hosted by {event.host.first_name} {event.host.last_name}
											</p>
										)}
										{event.cohosts && event.cohosts.length > 0 && (
											<p className="event-cohost">
												Co-host{event.cohosts.length > 1 ? "s" : ""}:{" "}
												{event.cohosts
													.map((c) => `${c.first_name} ${c.last_name}`)
													.join(", ")}
											</p>
										)}
										{event.description && (
											<p className="event-category">{event.description}</p>
										)}
										<p className="event-detail">
											{formatDate(event.event_date)} · {formatTime(event.start_time)}
										</p>
										<p className="event-detail">{event.location}</p>
										<p className="event-detail">Capacity: {event.capacity}</p>
										{/* <Link className="edit-link" to={`/events/${event.id}/edit`}>
											Edit
										</Link> */}
										<Link
											className="edit-link"
											to={`/events/${event.id}/attendees`}
											onClick={(e) => e.stopPropagation()}
										>
											Manage Event
										</Link>
									</>
								) : (
									<>
										<h3 className="event-name">{event.event_name}</h3>
										<p className="event-detail">
											{formatDate(event.event_date)} · {formatTime(event.start_time)}
										</p>
										<p className="event-detail">{event.location}</p>
										<span className="status-pill capitalize-first">{event.status}</span>
										<p className="event-detail">{event.confirmation_number}</p>
									</>
								)}
							</div>
						</div>
					))}
				</div>

				<button className="arrow-btn" onClick={showNext}>
					›
				</button>
			</div>
		);
	}

	return (
		<section className="panel">
			<div className="panel-header">
				<span className="panel-badge">★</span>
				<h2>{title}</h2>
				<span className="panel-count">{events.length} events</span>
			</div>
			<div className="panel-divider"></div>

			{body}
		</section>
	);
}

export default function HostDashboard() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const [search, setSearch] = useState("");
	const [hostingEvents, setHostingEvents] = useState([]);
	const [hostingLoading, setHostingLoading] = useState(true);
	const [hostingError, setHostingError] = useState("");
	const [rsvpEvents, setRsvpEvents] = useState([]);
	const [rsvpLoading, setRsvpLoading] = useState(true);
	const [rsvpError, setRsvpError] = useState("");
	const [calendarOpen, setCalendarOpen] = useState(false);

	useEffect(() => {
		async function loadHosting() {
			try {
				const res = await fetch(`${BASE_URL}/events/mine`, {
					credentials: "include",
				});
				if (!res.ok) throw new Error("Failed to load hosted events");
				const data = await res.json();
				setHostingEvents(data.events);
			} catch (err) {
				setHostingError(err.message);
			} finally {
				setHostingLoading(false);
			}
		}
		loadHosting();
	}, []);

	useEffect(() => {
		async function loadRsvps() {
			try {
				const res = await fetch(`${BASE_URL}/rsvps/me`, {
					credentials: "include",
				});
				if (!res.ok) throw new Error("Failed to load RSVPs");
				const data = await res.json();
				setRsvpEvents(data.rsvps);
			} catch (err) {
				setRsvpError(err.message);
			} finally {
				setRsvpLoading(false);
			}
		}
		loadRsvps();
	}, []);

	useEffect(() => {
		if (searchParams.get("calendar") === "open") {
			setCalendarOpen(true);
		}
	}, [searchParams]);

	function closeCalendar() {
		setCalendarOpen(false);
		navigate("/host/dashboard", { replace: true });
	}

	const filteredHosting = hostingEvents.filter((event) =>
		matchesSearch(event, search),
	);
	const filteredRsvp = rsvpEvents.filter((event) =>
		matchesSearch(event, search),
	);

	return (
		<AppLayout showSidebar>
			<div className="host-dashboard">

				<div className='dashboard-content'>
					<div className="search-bar">
						<span className="search-icon">⌕</span>
						<input
							type="text"
							placeholder="Search events"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
						/>
					</div>

				<EventRolodex

					title="Hosting"
					events={filteredHosting}
					emptyText="No matching hosted events"
					loading={hostingLoading}
					error={hostingError}
					kind="hosting"
				/>

			

				<EventRolodex
					title="RSVP"
					events={filteredRsvp}
					emptyText="No matching RSVP events"
					loading={rsvpLoading}
					error={rsvpError}
					kind="rsvp"
				/>
				</div>

				<EventCalendar
					isOpen={calendarOpen}
					onClose={closeCalendar}
					hostedEvents={hostingEvents}
					rsvpEvents={rsvpEvents}
					userId={user?.id}
				/>

			</div>
		</AppLayout>

	);
}
