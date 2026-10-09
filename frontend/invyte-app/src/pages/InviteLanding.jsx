import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getFormalDateParts, formatTime } from "../utils/dateTimeFormatters";
import { isUnlimitedCapacity } from "../utils/capacity";
import { resolveEventTheme } from "../components/events/eventThemes";
import InvitationEnvelope from "../components/events/InvitationEnvelope";
import "../css/InvitationTraining.css";

// Matches the envelope-opening CSS animation duration in App.css.
const ENVELOPE_ANIMATION_MS = 700;

export default function InviteLanding() {
	const { shareCode } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const [event, setEvent] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [envelopeOpen, setEnvelopeOpen] = useState(false);
	const [envelopeOpening, setEnvelopeOpening] = useState(false);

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
			} catch {
				setError("This invitation link is not valid.");
			} finally {
				setLoading(false);
			}
		}
		loadEvent();
	}, [shareCode]);

	function handleEnvelopeOpen() {
		const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
		if (prefersReducedMotion) {
			setEnvelopeOpen(true);
			return;
		}
		setEnvelopeOpening(true);
		setTimeout(() => setEnvelopeOpen(true), ENVELOPE_ANIMATION_MS);
	}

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
	const { theme, label: displayLabel } = resolveEventTheme({
		theme: event.theme,
		type: event.type,
	});
	const formalDate = getFormalDateParts(event.event_date, event.end_date);
	const formalStartTime = formatTime(event.start_time);
	const formalEndTime = formatTime(event.end_time);
	const formalTimeRange =
		formalStartTime && formalEndTime
			? `${formalStartTime} - ${formalEndTime}`
			: formalStartTime || formalEndTime || "";
	const formalTime = formalTimeRange ? `at ${formalTimeRange}` : "";


	const hostAtBottom = theme.hostPosition === 'bottom';
	const hostBlock = event.coHost && <p className="invitation-hosted-by">Hosted by {event.coHost}</p>;

	if (!envelopeOpen) {
		return (
			<div className="invitation-preview">
				<InvitationEnvelope theme={theme} onOpen={handleEnvelopeOpen} opening={envelopeOpening} />
			</div>
		);
	}

	return (
		<div className="invitation-preview">
			<div
				className={`invitation-card invitation-card-revealed ${theme.variant ? `invitation-card--${theme.variant}` : ''}`}
				style={{
					borderTopColor: theme.accentColor,
					'--invitation-accent': theme.accentColor,
					'--invitation-highlight': theme.accentHighlight,
				}}
			>
				{theme.showEmoji !== false && (
					<span className="invitation-ornament" style={{ color: theme.accentColor }}>
						{theme.ornament}
					</span>
				)}
				<p className="invitation-eyebrow">You're invited to a {displayLabel}</p>

				<h2 className={`invitation-title ${!event.name ? 'invitation-title-placeholder' : ''}`}>
					{event.name || "Untitled Event"}
				</h2>

				<div
					className="invitation-divider"
					style={{ backgroundColor: theme.accentColor }}
				></div>

				{!hostAtBottom && hostBlock}

				{formalDate.isRange ? (
							<>
						<p className="invitation-date">
							
							{formalDate.start}
						</p>
						<span>to</span>
						<p className="invitation-date">
				
							{formalDate.end}
						</p>
					</>
		
				) : (
					<p className="invitation-date">
						<span className="invitation-icon" aria-hidden="true">📅</span>
						{formalDate.start || "Date to be announced"}
					</p>
				)}

				{(formalTime || event.location) && (
					<div className="invitation-time-location">
						{formalTime && (
							<p><span className="invitation-text">{formalTime}</span></p>
						)}
						{event.location && (
							<p><span className="invitation-icon" aria-hidden="true">📍</span><span className="invitation-text">{event.location}</span></p>
						)}
					</div>
				)}

				{(event.attire || event.meals) && (
					<div className="invitation-notes">
						{event.attire && <p>Attire: {event.attire}</p>}
						{event.meals?.length > 0 && (
							<div className="invitation-meal-chips">
								{event.meals.map((meal) => (
									<span key={meal} className="invitation-meal-chip">{meal}</span>
								))}
							</div>
						)}
					</div>
				)}

				{event.description && <p className="invitation-comments">{event.description}</p>}

				{event.capacity && !isUnlimitedCapacity(event.capacity) && (
					<p className="invitation-rsvp">
						Kindly RSVP — {event.capacity} seats available
					</p>
				)}

				{hostAtBottom && hostBlock && <div className="invitation-host-bottom">{hostBlock}</div>}

				<button className="submit-btn" style={{alignSelf: 'center', marginTop: 'var(--space-6)'}} type="button" onClick={handleRsvpClick}>
					RSVP to this Event
				</button>
			</div>
		</div>
	);
} 