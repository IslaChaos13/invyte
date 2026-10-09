import { resolveEventTheme, otherThemeKey } from "./eventThemes";
import { formatTime, getFormalDateParts } from '../../utils/dateTimeFormatters'
import '../../css/InvitationTraining.css'


export default function EventPreview({ form, host }) {

	const { theme, label: displayLabel } = resolveEventTheme({
		theme: form.type?.toLowerCase() === "other" ? otherThemeKey(form.otherColor) : undefined,
		type: form.type,
		customType: form.customType,
	});


	const formalDate = getFormalDateParts(form.date, form.endDate);
	const formalStartTime = formatTime(form.start_time);
	const formalEndTime = formatTime(form.endTime);

	const formalTimeRange = formalStartTime && formalEndTime ? `${formalStartTime} - ${formalEndTime}` : formalStartTime || formalEndTime || "";
	const formalTime = formalTimeRange ? `at ${formalTimeRange}` : "";

	const hostAtBottom = theme.hostPosition === 'bottom';
	const hostBlock = (
		<>
			<p className='invitation-hosted-by'>Hosted by {host?.first_name} {host?.last_name}</p>
			{form.coHost && (
				<p className="invitation-hosted-by">Co-Hosted by {form.coHost}</p>
			)}
		</>
	);

	return (
		<div className='invitation-preview'>
			<div
				className={`invitation-card ${theme.variant ? `invitation-card--${theme.variant}` : ''}`}
				style={{
					borderTopColor: theme.accentColor,
					'--invitation-accent': theme.accentColor,
					'--invitation-highlight': theme.accentHighlight,
				}}
			>

				{theme.showEmoji !== false && (
					<span className='invitation-ornament' style={{ color: theme.accentColor }}>{theme.ornament}</span>
				)}
				<p className='invitation-eyebrow'>You're invited to a {displayLabel}</p>

				<h2 className={`invitation-title ${!form.title ? 'invitation-title-placeholder' : ''}`}>
					{form.title || 'Your event title'}
				</h2>

				<div className='invitation-divider' style={{ backgroundColor: theme.accentColor }}></div>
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

				{(formalTime || form.location) && (
					<div className="invitation-time-location">
						{formalTime && (
							<p><span className="invitation-text">{formalTime}</span></p>
						)}
						{form.location && (
							<p><span className="invitation-icon" aria-hidden="true">📍</span><span className="invitation-text">{form.location}</span></p>
						)}
					</div>
				)}

				{(form.attire || form.meals) && (
					<div className="invitation-notes">
						{form.attire && <p>Attire: {form.attire}</p>}
						{form.meals?.length > 0 && (
							<div className="invitation-meal-chips">
								{form.meals.map((meal) => (
									<span key={meal} className="invitation-meal-chip">{meal}</span>
								))}
							</div>
						)}
					</div>
				)}

				{form.comments && (
					<p className="invitation-comments">{form.comments}</p>
				)}

				{form.hasCapacity !== "no" && form.capacity && (
					<p className="invitation-rsvp">
						Kindly RSVP — {form.capacity} seats available
					</p>
				)}

				{hostAtBottom && <div className="invitation-host-bottom">{hostBlock}</div>}

			</div>
		</div>
	)

}