import { eventThemes, DEFAULT_THEME_KEY } from "./eventThemes";
import { formatTime, formatFormalDate } from '../../utils/dateTimeFormatters'



export default function EventPreview({form}) {
  const key = form.type?.toLowerCase()
  const theme = eventThemes[key] || eventThemes[DEFAULT_THEME_KEY];

	 const displayLabel =
    key === 'other' && form.customType
      ? form.customType
      : theme.label;


  const formalDate = formatFormalDate(form.date);
  const formalStartTime = formatTime(form.start_time);
	const formalEndTime = formatTime(form.end_time);
	
	const formalTime = formalStartTime && formalEndTime ? `${formalStartTime} - ${formalEndTime}` : formalStartTime || formalEndTime || "";


  return(
    <div className = 'invitation-preview'>
      <div className= 'invitation-card' style={{borderTopColor: theme.accentColor}}>

        <span className='invitation-ornament' style={{color: theme.accentColor}}>{theme.ornament}</span>
        <p className='invitation-eyebrow'>You're invited to a {displayLabel}</p>

        <h2 className='invitation-title'>{form.title || 'Untitle Event'}</h2>

        <div className='invitation-divider' style={{backgroundColor: theme.accentColor}}></div>

        	{form.coHost && (
					<p className="invitation-hosted-by">Hosted by {form.coHost}</p>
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
 
				{form.capacity && (
					<p className="invitation-rsvp">
						Kindly RSVP — {form.capacity} seats available
					</p>
				)}

      </div>
    </div>
  )

}