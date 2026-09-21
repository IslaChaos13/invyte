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

// Normalizes a date string ('YYYY-MM-DD' or ISO with a 'T') into a local midnight Date.
function parseLocalDate(value) {
	if (!value) return new Date(NaN);
	const datePart = value.split("T")[0];
	const [year, month, day] = datePart.split("-").map(Number);
	return new Date(year, month - 1, day);
}

// Combines event_date + start_time ('HH:mm:ss') into one local Date.
function combineDateAndTime(dateStr, timeStr) {
	const date = parseLocalDate(dateStr);
	if (isNaN(date) || !timeStr) return date;
	const [hours, minutes] = timeStr.split(":");
	date.setHours(Number(hours), Number(minutes), 0, 0);
	return date;
}

function matchesSelectedDate(rsvp, selectedDate) {
	if (!selectedDate) return true;
	const rsvpDate = parseLocalDate(rsvp.event_date);
	const sel = parseLocalDate(selectedDate);
	return (
		rsvpDate.getFullYear() === sel.getFullYear() &&
		rsvpDate.getMonth() === sel.getMonth() &&
		rsvpDate.getDate() === sel.getDate()
	);
}

export default function MyRsvps({ onRsvpsLoaded, selectedDate, onClearDateFilter }) {
	const { rsvps, rsvpsLoading, rsvpsError, fetchRsvps, updateRsvp, cancelRsvp } = useEvent();
	const [search, setSearch] = useState("");
	const [editRsvp, setEditRsvp] = useState(null)
	const [cancelTarget, setCancelTarget] = useState(null);
	const [cancelMessage, setCancelMessage] = useState("");

	useEffect(() => {
		fetchRsvps()
	}, [fetchRsvps]);

	useEffect(() => {
		if (!onRsvpsLoaded) return;
		onRsvpsLoaded(
			rsvps
				.map((rsvp) => {
					const combined = combineDateAndTime(rsvp.event_date, rsvp.start_time);
					if (isNaN(combined)) {
						console.warn("Skipping RSVP with invalid/missing event date:", rsvp);
						return null;
					}
					return {
						id: rsvp.id,
						date: combined.toISOString(),
						time: rsvp.start_time,
						title: rsvp.event_name,
					};
				})
				.filter(Boolean)
		);
	}, [rsvps, onRsvpsLoaded]);

	const filteredRsvps = rsvps
		.filter((rsvp) => matchesSearch(rsvp, search))
		.filter((rsvp) => matchesSelectedDate(rsvp, selectedDate));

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
			<div className="search-bar ">
				<span className="search-icon">⌕</span>
				<span><input
					type="text"
					placeholder="Search RSVPs"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/></span>
			</div>

			<section className="panel">
				<div className="panel-header">
					<span className="panel-badge">★</span>
					<h2>My RSVPs</h2>
					<span className="panel-count">{filteredRsvps.length} events</span>
				</div>
				<div className="panel-divider"></div>

				{selectedDate && (
					<p className="empty-message flex items-center justify-between">
						<span>Showing RSVPs on {formatDate(selectedDate)}</span>
						{onClearDateFilter && (
							<button type="button" className="btn btn-sm" onClick={onClearDateFilter}>
								Clear
							</button>
						)}
					</p>
				)}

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
									<p className="event-cohost">{rsvp.confirmation_number}</p>
									<p className='event-detail'>Co-Host: {rsvp.cohost || 'No Cohost'}</p>
									<p className="event-detail">{formatDate(rsvp.event_date)}</p>
									<p className="event-detail">{rsvp.location}</p>
									<p className="event-detail">Meal: {rsvp.meal_preference}</p>
									<span className="status-pill capitalize-first">{rsvp.status}</span>
									<div className='event-actions flex gap-2 mt-2'>
									<button className='btn btn-sm' onClick={() => {
										
										setEditRsvp(rsvp);
									}}>Edit RSVP</button>
									<button className='btn btn-sm' onClick={() => setCancelTarget(rsvp)}>Cancel RSVP</button>
								</div>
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
				<p>If you change your mind, you'll need to RSVP again — your spot is not guaranteed.</p>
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