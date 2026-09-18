import { useEffect, useState } from "react";
import { useEvent } from "../../context/EventContext";
import { formatDate } from "../../utils/dateTimeFormatters";
import EditRsvpModal from "./EditRsvpModal";
import Modal from "../common/Modal";

function matchesSearch(rsvp, search) {
	const query = search.trim().toLowerCase();
	if (!query) return true;
	return (
		rsvp.event_name.toLowerCase().includes(query) ||
		rsvp.location.toLowerCase().includes(query)
	);
}

export default function MyRsvps() {
	const { rsvps, rsvpsLoading, rsvpsError, fetchRsvps, updateRsvp, cancelRsvp } = useEvent();
	const [search, setSearch] = useState("");
	const [editRsvp, setEditRsvp] = useState(null)
	const [cancelTarget, setCancelTarget] = useState(null);
	const [cancelMessage, setCancelMessage] = useState("");

	useEffect(() => {
		fetchRsvps()
	}, [fetchRsvps]);

	const filteredRsvps = rsvps.filter((rsvp) => matchesSearch(rsvp, search));

	const handleModalSubmit = (updates) => {
		updateRsvp(editRsvp.id, updates);
		setEditRsvp(null)
	};

	async function handleConfirmCancel() {
		await cancelRsvp(cancelTarget.id);
		setCancelTarget(null);
		setCancelMessage("RSVP cancelled. Your spot is now available to another registrant.");
	}

	return (
		<>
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

				{cancelMessage && <p className="empty-message">{cancelMessage}</p>}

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
									<button className='btn' onClick={() => setCancelTarget(rsvp)}>Cancel RSVP</button>
								</div>
							</div>
						))}
					</div>
				)}
			</section>

			<EditRsvpModal
				rsvp={editRsvp}
				isOpen={!!editRsvp}
				onClose={() => setEditRsvp(null)}
				onSubmit={handleModalSubmit}
			/>

			<Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel RSVP?">
				<p>Your spot will become available to another guest.</p>
				<p>Refund information is not managed in Invyte for this event.</p>
				<div className="modal-actions flex justify-center gap-2 mt-4">
					<button type="button" className="btn" onClick={() => setCancelTarget(null)}>
						Keep RSVP
					</button>
					<button type="button" className="btn btn-primary" onClick={handleConfirmCancel}>
						Cancel RSVP
					</button>
				</div>
			</Modal>
		</>
	);
}
