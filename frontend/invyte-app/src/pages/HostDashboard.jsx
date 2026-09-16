import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import TopNavBar from "../layouts/TopNavBar";
import { useAuth } from '../context/AuthContext'
import EventAttendeeList from '../components/events/EventAttendeeList'
import { formatDate, formatTime } from "../utils/dateTimeFormatters";
import other from '../assets/other.png'
import SideBar from "../layouts/Sidebar";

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
	const fields = [
		event.name,
		event.category,
		event.description,
		event.location,
		event.share_code,
	];
	return fields.some((field) => field && field.toLowerCase().includes(query));
}

function EventRolodex({ title, events, emptyText, loading, error }) {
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
						<div className="event-card" key={event.id || event.name}>
							<div className="event-image"><img src={other} alt='Other' /></div>
							<div className="event-info">
								<h3 className="event-name">{event.name}</h3>
								{event.host_name && (
									<p className="event-host">Hosted by {event.host_name}</p>
								)}
								{event.co_host_name && (
									<p className="event-cohost">Co-host: {event.co_host_name}</p>
								)}
								{event.event_date ? (
									<>
										{event.description && (
											<p className="event-category">{event.description}</p>
										)}
										<p className="event-detail">
											{formatDate(event.event_date)} · {formatTime(event.start_time)}
										</p>
										<p className="event-detail">{event.location}</p>
										<p className="event-detail">Capacity: {event.capacity}</p>
										<Link className="edit-link" to={`/events/${event.id}/edit`}>
											Edit
										</Link>
										 <Link
                className="edit-link"
                to={`/rsvps/event/${event.id}`}
                onClick={(e) => e.stopPropagation()}
              >
                Manage RSVPs
              </Link>
									</>
								) : (
									<>
										<p className="event-category">{event.category}</p>
										<p className="event-detail">{event.date}</p>
										<p className="event-detail">{event.location}</p>
										<span className="status-pill">{event.status}</span>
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
	const {user} = useAuth();
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [hostingEvents, setHostingEvents] = useState([]);
	const [hostingLoading, setHostingLoading] = useState(true);
	const [hostingError, setHostingError] = useState("");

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

	const filteredHosting = hostingEvents.filter((event) =>
		matchesSearch(event, search),
	);
	const filteredParticipating = participatingEvents.filter((event) =>
		matchesSearch(event, search),
	);

	return (
		<div className="host-dashboard">
			<TopNavBar role={user?.role}/>
			<div className='flex justify-between item-center mb-4 p-4'>
				
			</div>
			
<div className='flex items-start gap-6 px-6'>
	<SideBar />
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
					loading={hostingLoading}
					error={hostingError}
				/>
		


				<EventRolodex
					title="Participating"
					events={filteredParticipating}
					emptyText="No matching participating events"
				/>
			</main>
</div>
		
		</div>
	);
}
