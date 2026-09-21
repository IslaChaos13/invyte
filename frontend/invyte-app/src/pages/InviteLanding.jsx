import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { formatFormalDate, formatTime } from "../utils/dateTimeFormatters";
import { eventThemes, DEFAULT_THEME_KEY } from "../components/events/eventThemes";

export default function InviteLanding() {
	const { shareCode } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const [event, setEvent] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		async function loadEvent() {
			try {
				const res = await fetch(`${BASE_URL}/events/share/${shareCode}`, {
					credentials: "include",
				});

				if (res.status === 410) {
					setError("This invitation has expired.");
					return;
				}

				if (!res.ok) {
					setError("This invitation link is not valid.");
					return;
				}

				const data = await res.json();
				setEvent(data.event);
			} catch (err) {
				setError("This invitation link is not valid.");
			} finally {
				setLoading(false);
			}
		}
		loadEvent();
	}, [shareCode]);

	function handleRsvpClick() {
		const rsvpPath = `/events/${event.id}/rsvp`;

		if (user) {
			navigate(rsvpPath);
			return;
		}
		navigate(`/login?redirect=${encodeURIComponent(rsvpPath)}`);
	}

	if (loading) {
		return (
			<div className="invitation-preview">
				<div className='invitation-card'>
				<p className='event-detail'>Loading invitation...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="invitation-preview">
				<div className="invitation-card">
					<p className="submit-note">{error}</p>
				</div>
			</div>
		);
	}

	/* ------------- Formalizing the Invyte Landing Page ------------*/
	const key = event.type?.toLowerCase();
	const theme = eventThemes[key] || eventThemes[DEFAULT_THEME_KEY];
	const displayLabel =
		key === "other" && event.customType 
			? event.customType
			: theme.label;
	const formalDate = formatFormalDate(event.event_date);
	const formalStartTime = formatTime(event.start_time);
	const formalEndTime = formatTime(event.end_time);
	const formalTime =
		formalStartTime && formalEndTime
			? `${formalStartTime} - ${formalEndTime}`
			: formalStartTime || formalEndTime || "";


	return (
		<div className="invitation-preview">
			<div className="invitation-card" style={{ borderTopColor: theme.accentColor }}>
				<span className="invitation-ornament" style={{ color: theme.accentColor }}>
					{theme.ornament}
				</span>
				<p className="invitation-eyebrow">You're invited to a {displayLabel}</p>

				<h2 className="invitation-title">{event.name || "Untitled Event"}</h2>

				<div
					className="invitation-divider"
					style={{ backgroundColor: theme.accentColor }}
				></div>

				{event.coHost && <p className="invitation-hosted-by">Hosted by {event.coHost}</p>}

				<p className="invitation-date">{formalDate || "Date to be announced"}</p>

				{(formalTime || event.location) && (
					<p className="invitation-time-location">
						{formalTime}
						{formalTime && event.location ? " · " : ""}
						{event.location}
					</p>
				)}

				{(event.attire || event.meals) && (
					<div className="invitation-notes">
						{event.attire && <p>Attire: {event.attire}</p>}
						{event.meals?.length > 0 && (
							<p>Meal options: {event.meals.join(", ")}</p>
						)}
					</div>
				)}

				{event.comments && <p className="invitation-comments">{event.comments}</p>}

				{event.capacity && (
					<p className="invitation-rsvp">
						Kindly RSVP — {event.capacity} seats available
					</p>
				)}

				<button className="submit-btn" style={{alignSelf: 'center', marginTop: 'var(--space-6)'}} type="button" onClick={handleRsvpClick}>
					RSVP to this Event
				</button>
			</div>
		</div>
	);
}