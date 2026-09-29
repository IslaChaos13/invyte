import { Link } from 'react-router-dom';
import { formatDate, formatTime } from '../../utils/dateTimeFormatters';
import { statusLabel } from '../rsvp/rsvpStatus';
import { resolveEventTheme } from '../../components/events/eventThemes'
import { useAuth } from '../../context/AuthContext';

export default function EventAttendeeHeader({
  event,
  stats,
  filteredRsvps,
  inviteLink,
  linkCopied,
  onCopyLink,
  onEmailAttendees,
  onExportCsv,
  onRequestDelete,
}) {
  const { theme } = resolveEventTheme(event ?? {})
  const { user } = useAuth();
  // Cohosts can manage the event but only the primary host or an admin can delete it.
  const canDelete = user?.role === 'admin' || (user && event?.host_id === user.id);

  return (
    <div className='attendee-header-grid'>

    
      <div className='stat-list'>
        <div className='stat-card'>
          <span className='stat-label'>Invitations Sent</span>
          <span className='stat-value'>{stats.total}</span>
        </div>
        <div className='stat-card stat-card-confirmed'>
          <span className='stat-label'>{statusLabel('confirmed')}</span>
          <span className='stat-value'>{stats.confirmed}</span>
        </div>
        <div className='stat-card stat-card-maybe'>
          <span className='stat-label'>{statusLabel('maybe')}</span>
          <span className='stat-value'>{stats.maybe}</span>
        </div>
        <div className='stat-card stat-card-declined'>
          <span className='stat-label'>{statusLabel('declined')}</span>
          <span className='stat-value'>{stats.declined}</span>
        </div>
      </div>

   
      <div className='invitation-card invitation-card-compact'>
        {event?.ornament && (
          <div className='invitation-ornament'>
            	<span className="invitation-ornament" style={{ color: theme.accentColor }}>
					{theme.ornament}
				</span>
          </div>
        )}
        <p className='invitation-eyebrow' style={{ color: 'var(--color-secondary)' }}>
          Event Preview
        </p>
        <h1 className='invitation-title'>{event?.name}</h1>
        <div className='invitation-divider' style={{ background: 'var(--brand-accent)' }}></div>

        <div style={{ width: '100%' }}>
              <div className='invitation-field'>
            <span className='invitation-field-label'>Host</span>
            <span className='invitation-field-value'>
              {event?.host && `${event.host.rank ? `${event.host.rank} ` : ''}${event.host.first_name} ${event.host.last_name}`}
            </span>
          </div>
          {event?.cohosts?.length > 0 && (
            <div className='invitation-field'>
              <span className='invitation-field-label'>Co-Host{event.cohosts.length > 1 ? 's' : ''}</span>
              <span className='invitation-field-value'>
                {event.cohosts
                  .map((cohost) => `${cohost.rank ? `${cohost.rank} ` : ''}${cohost.first_name} ${cohost.last_name}`)
                  .join(', ')}
              </span>
            </div>
          )}
          <div className='invitation-field'>
            <span className='invitation-field-label'>Date</span>
            <span className='invitation-field-value'>{formatDate(event?.event_date)}</span>
          </div>
          <div className='invitation-field'>
            <span className='invitation-field-label'>Time</span>
            <span className='invitation-field-value'>{formatTime(event?.start_time)}</span>
          </div>
          <div className='invitation-field'>
            <span className='invitation-field-label'>Location</span>
            <span className='invitation-field-value'>{event?.location}</span>
          </div>
          <div className='invitation-field'>
            <span className='invitation-field-label'>Description</span>
            <span className='invitation-field-value'>{event?.description}</span>
          </div>
        </div>
        {event?.has_meals && (
          <div className='invitation-field'>
            <span className='invitation-field-label'>Meal Options</span>
            <span className='invitation-field-value'>{event?.meals?.length ? event.meals.join(',') : 'Yes'}</span>
          </div>
        )}

        <div className='invitation-action-row'>
          <Link
            to={`/events/${event.id}/edit`}
            className='btn btn-primary btn-sm invitation-edit-btn'
          >
            Edit Event
          </Link>
          {canDelete && (
            <button
              type='button'
              onClick={onRequestDelete}
              className='btn btn-error btn-sm invitation-edit-btn'
            >
              Delete Event
            </button>
          )}
        </div>
      </div>

      <div className='attendee-actions'>
        <button
          type='button'
          className='btn btn-outline btn-primary'
          onClick={() => onExportCsv(filteredRsvps, `${event?.name || 'event'}-attendees.csv`)}
        >
          Download as CSV
        </button>
        <button
          type='button'
          className='btn btn-outline btn-secondary'
          onClick={onCopyLink}
          disabled={!inviteLink}
        >
          Copy Invite Link
        </button>
        {linkCopied && <p className='link-copied-note'>Link copied!</p>}
        <button
          type='button'
          className='btn btn-outline btn-secondary'
          onClick={onEmailAttendees}
        >
          Email Additional Attendees
        </button>
      </div>
    </div>
  );
}