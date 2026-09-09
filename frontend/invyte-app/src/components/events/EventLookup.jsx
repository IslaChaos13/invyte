import { useState, useEffect, useRef } from 'react'
import eventLookup from '../../utils/eventLookup'
import FormField from '../common/FormField'

export default function Eventlookup() {
  const [event_id, setEvent_id] = useState('')
  const [eventResult, setEventResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const modalRef = useRef(null)

  const formatDate = (isoString) =>
    new Date(isoString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

const formatTime = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

  async function eLookup(e) {
    e.preventDefault();
    setLoading(true);
    setError('')
    setEventResult(null)

    try {
      const result = await eventLookup(event_id);

      if (!result) {
        setError('No event found.')
      } else {
        setEventResult(result)
      }
    } catch (err) {
      setError('Unable to look up event')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (eventResult && modalRef.current) {
      modalRef.current.showModal();
    }
  }, [eventResult])

  return (
    <>
      <form onSubmit={eLookup} className='flex-1 w-full flex flex-col items-center px-6 py-4 h-full'>
        <h2 className='text-lg font-medium text-center text-primary p-4'>Find an Event</h2>
        <FormField
          label='Event ID'
          id='event_id'
          type='text'
          value={event_id}
          onChange={(e) => setEvent_id(e.target.value)}
          placeholder='Enter the event id.'
          className='input input-bordered w-full text-center'
          wrapperClassName='w-full flex flex-col items-center'
          labelClassName='text-center'
        />

        <button className='btn btn-primary w-full mt-auto' type='submit' disabled={loading}>
          {loading ? 'Lookin up event...' : 'Find my Event'}
        </button>
        {error && <p className='text-error text-sm text-center'>{error}</p>}
      </form>

      {eventResult && (
        <dialog ref={modalRef} className="modal">
          <div className="modal-box">
            <form method="dialog">
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
            </form>
            <h3 className="text-lg font-medium text-center text-success">EVENT FOUND!</h3>

            <div className="stat">
              <div className="stat-title text-info">Evemt Date</div>
              <div className="stat-value text-sm text-center text-accent">{eventResult.name}</div>
            </div>

            <div className="stat">
              <div className="stat-title text-info">Date</div>
              <div className="stat-value text-sm text-center text-accent">{formatDate(eventResult.event_date)}</div>
            </div>

              <div className="stat">
              <div className="stat-title text-info">Time</div>
              <div className="stat-value text-sm text-center text-accent">{formatTime(eventResult.start_time)}</div>
            </div>

            <div className="stat">
              <div className="stat-title text-info">Location</div>
              <div className="stat-value text-sm text-center text-accent">{eventResult.location}</div>
            </div>
            <div className="stat">
              <div className="stat-title text-info">Description</div>
              <div className="stat-value text-sm text-center text-accent">{eventResult.description}</div>
            </div>
          </div>
        </dialog>
      )}
    </>
  )
}