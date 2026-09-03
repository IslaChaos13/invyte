import { useState } from "react";
import { Link } from "react-router-dom";
import "./HostDashboard.css";

const hostingEvents = [
	{
		name: "Combat Systems Workshop",
		category: "Professional Development",
		date: "May 24, 2025",
		location: "Bldg. 210, Classroom 3",
		status: "Planned",
	},
	{
		name: "Commander's Call",
		category: "Unit Event",
		date: "June 2, 2025",
		location: "Main Auditorium",
		status: "Open",
	},
	{
		name: "Professional Development Seminar",
		category: "Training",
		date: "June 15, 2025",
		location: "Building 401",
		status: "Planned",
	},
];

const participatingEvents = [
	{
		name: "Airpower Leadership Forum",
		category: "Leadership",
		date: "Jun 12, 2025",
		location: "Base Theater",
		status: "Interested",
	},
	{
		name: "Wing Awards Banquet",
		category: "Formal Event",
		date: "July 8, 2025",
		location: "Heritage Club",
		status: "Attending",
	},
	{
		name: "Cyber Training Workshop",
		category: "Training",
		date: "July 18, 2025",
		location: "Training Center",
		status: "Registered",
	},
];

function matchesSearch(event, search) {
	const query = search.trim().toLowerCase();
	if (!query) return true;
	return (
		event.name.toLowerCase().includes(query) ||
		event.category.toLowerCase().includes(query) ||
		event.location.toLowerCase().includes(query)
	);
}

function EventRolodex({ title, events, emptyText }) {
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

	return (
		<section className="panel">
			<div className="panel-header">
				<span className="panel-badge">★</span>
				<h2>{title}</h2>
				<span className="panel-count">{events.length} events</span>
			</div>
			<div className="panel-divider"></div>

			{visibleEvents.length === 0 ? (
				<p className="empty-message">{emptyText}</p>
			) : (
				<div className="rolodex">
					<button className="arrow-btn" onClick={showPrev}>‹</button>

					<div className="event-row">
						{visibleEvents.map((event) => (
							<div className="event-card" key={event.name}>
								<div className="event-image"></div>
								<div className="event-info">
									<h3 className="event-name">{event.name}</h3>
									<p className="event-category">{event.category}</p>
									<p className="event-detail">{event.date}</p>
									<p className="event-detail">{event.location}</p>
									<span className="status-pill">{event.status}</span>
								</div>
							</div>
						))}
					</div>

					<button className="arrow-btn" onClick={showNext}>
						›
					</button>
				</div>
			)}
		</section>
	);
}

export default function HostDashboard() {
	const [search, setSearch] = useState("");

	const filteredHosting = hostingEvents.filter((event) =>
		matchesSearch(event, search),
	);
	const filteredParticipating = participatingEvents.filter((event) =>
		matchesSearch(event, search),
	);

	return (
		<div className="host-dashboard">
			<header className="navbar">
				<div className="navbar-hump"></div>

				<nav className="nav-group nav-left">
					<span className="nav-link">Home</span>
					<span className="nav-link">Profile</span>
				</nav>

				<div className="navbar-logo">
					<span>IN</span>
				</div>

				<nav className="nav-group nav-right">
					<Link className="nav-link" to="/create-event">
						Create Events
					</Link>
					<span className="nav-link">Calendar</span>
				</nav>

				<span className="nav-logout">Log Out</span>
			</header>

			<main className="dashboard-content">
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
				/>
				<EventRolodex
					title="Participating"
					events={filteredParticipating}
					emptyText="No matching participating events"
				/>
			</main>
		</div>
	);
}
