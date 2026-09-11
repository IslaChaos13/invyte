import { useEffect, useState } from "react";
import { useEvent } from "../../context/EventContext";
import '../../pages/HostDashboard.css'
import { formatDate } from "../../utils/dateTimeFormatters";
import EditRsvpModal from "./EditRsvpModal";

function matchesSearch(rsvp, search) {
	const query = search.trim().toLowerCase();
	if (!query) return true;
	return (
		rsvp.event_name.toLowerCase().includes(query) ||
		rsvp.location.toLowerCase().includes(query)
	);
}

export default function MyRsvps() {
	const { rsvps, rsvpsLoading, rsvpsError, fetchRsvps, updateRsvp } = useEvent();
	const [search, setSearch] = useState("");
	const [editRsvp, setEditRsvp] = useState(null)

	useEffect(() => {
		fetchRsvps()
	}, [fetchRsvps]);

	const filteredRsvps = rsvps.filter((rsvp) => matchesSearch(rsvp, search));

	const handleModalSubmit = (updates) => {
		updateRsvp(editRsvp.id, updates);
		setEditRsvp(null)
	};

	return (
		<div className="host-dashboard">
			<main className="dashboard-content">
				<div className="search-bar">
					<span className="search-icon">⌕</span>
					<input
						type="text"
						placeholder="Search RSVPs"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>

				<section className="panel">
					<div className="panel-header">
						<span className="panel-badge">★</span>
						<h2>My RSVPs</h2>
						<span className="panel-count">{filteredRsvps.length} events</span>
					</div>
					<div className="panel-divider"></div>

					{rsvpsLoading && <p className="empty-message">Loading RSVPs…</p>}
					{rsvpsError && <p className="empty-message">{rsvpsError}</p>}

					{!rsvpsLoading && !rsvpsError && filteredRsvps.length === 0 ? (
						<p className="empty-message">No RSVPs yet</p>
					) : (
						<div className="event-row">
							{filteredRsvps.map((rsvp) => (
								<div className="event-card" key={rsvp.id}>
									<div className="event-image"></div>
									<div className="event-info">
										<h3>{rsvp.name}</h3>
										<h1 className="event-name">{rsvp.event_name}</h1>
										<p className="event-detail">{rsvp.confirmation_number}</p>
										<p className="event-detail">{formatDate(rsvp.event_date)}</p>
										<p className="event-detail">{rsvp.location}</p>
										<p className="event-detail">Meal: {rsvp.meal_preference}</p>
										<span className="status-pill capitalize-first">{rsvp.status}</span>
										<button className='btn' onClick={() => {
											console.log('clicked', rsvp);
											setEditRsvp(rsvp);
										}}>Edit RSVP</button>

									</div>
								</div>
							))}
						</div>
					)}
				</section>
			</main>

			<EditRsvpModal
				rsvp={editRsvp}
				isOpen={!!editRsvp}
				onClose={() => setEditRsvp(null)}
				onSubmit={handleModalSubmit}
			/>

		</div>
	);
}