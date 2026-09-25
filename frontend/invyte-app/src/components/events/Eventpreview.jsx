import { resolveEventTheme } from "./eventThemes";
import { formatTime, formatFormalDate } from '../../utils/dateTimeFormatters'


export default function EventPreview({ form, host }) {

	const { theme, label: displayLabel } = resolveEventTheme({
		type: form.type,
		customType: form.customType,
	});


	const formalDate = formatFormalDate(form.date);
	const formalStartTime = formatTime(form.start_time);
	const formalEndTime = formatTime(form.endTime);

	const formalTime = formalStartTime && formalEndTime ? `${formalStartTime} - ${formalEndTime}` : formalStartTime || formalEndTime || "";


	return (
		<div className='invitation-preview'>
			<div className='invitation-card' style={{ borderTopColor: theme.accentColor }}>

				<span className='invitation-ornament' style={{ color: theme.accentColor }}>{theme.ornament}</span>
				<p className='invitation-eyebrow'>You're invited to a {displayLabel}</p>

				<h2 className='invitation-title'>{form.title || 'Untitle Event'}</h2>

				<div className='invitation-divider' style={{ backgroundColor: theme.accentColor }}></div>
				<p className='invitation-hosted-by'>Hosted by {host?.first_name} {host?.last_name}</p>
			

				{form.coHost && (
					<p className="invitation-hosted-by">Co-Hosted by {form.coHost}</p>
				)}

				<p className="invitation-date">{formalDate || "Date to be announced"}</p>

				{(formalTime || form.location) && (
					<p className="invitation-time-location">
						{formalTime}
						{formalTime && form.location ? " · " : ""}
						{form.location}
					</p>
				)}

				{(form.attire || form.meals) && (
					<div className="invitation-notes">
						{form.attire && <p>Attire: {form.attire}</p>}
						{form.meals?.length > 0 && (
							<p>Meal options: {form.meals.join(', ')}</p>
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

			</div>
		</div>
	)

}