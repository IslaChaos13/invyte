import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import { formatDate, formatTime } from "../utils/dateTimeFormatters";

export default function InviteLanding() {
	const { shareCode } = useParams();
	const navigate = useNavigate();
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

	if (loading) {
		return (
			<div className="create-event">
				<p>Loading invitation...</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="create-event">
				<div className="create-event-form">
					<p className="submit-note">{error}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="create-event">
			<header className="create-event-header">
				<h1>{event.name}</h1>
			</header>

			<div className="create-event-form">
				{event.description && <p className="event-detail">{event.description}</p>}
				<p className="event-detail">
					{formatDate(event.event_date)} · {formatTime(event.start_time)}
				</p>
				<p className="event-detail">{event.location}</p>

				<button
					className="submit-btn"
					type="button"
					onClick={() => navigate(`/events/${event.id}/rsvp`)}
				>
					RSVP to this Event
				</button>
			</div>
		</div>
	);
}
