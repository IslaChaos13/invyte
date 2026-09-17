import { useState } from 'react'
import eventLookup from '../../utils/eventLookup'
import FormField from '../common/FormField'
import Modal from '../common/Modal'
import { formatDate, formatTime } from '../../utils/dateTimeFormatters'
import { useNavigate } from 'react-router-dom'

export default function Eventlookup() {
  const [event_id, setEvent_id] = useState('')
  const [eventResult, setEventResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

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

      <Modal isOpen={!!eventResult} onClose={() => setEventResult(null)} title="EVENT FOUND!">
        {eventResult && (
          <>
            <div className="stat">
              <div className="text-info text-primary">Event Name</div>
              <div className="text-sm text-center text-secondary">{eventResult.name}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">Date</div>
              <div className="text-sm text-center text-secondary">{formatDate(eventResult.event_date)}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">Time</div>
              <div className="text-sm text-center text-secondary">{formatTime(eventResult.start_time)}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">Location</div>
              <div className="text-sm text-center text-secondary">{eventResult.location}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">Description</div>
              <div className="text-sm text-center text-secondary">{eventResult.description}</div>
            </div>

            <button
              className='btn btn-primary w-full mt-4'
              onClick={() => navigate(`/events/${eventResult.id}/rsvp`)}
            >
              Register for Event
            </button>
          </>
        )}
      </Modal>
    </>
  )
}