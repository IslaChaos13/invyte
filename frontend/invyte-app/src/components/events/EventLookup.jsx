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
      <form onSubmit={eLookup} className='panel flex-1 w-full flex flex-col items-center h-full'>
        <div className='panel-header w-full justify-center'>
          <h2 className='text-lg font-medium text-center text-base-content'>Find an Event</h2>
        </div>
        <div className='panel-divider w-full' />

        <FormField
          label='Event ID'
          id='event_id'
          type='text'
          value={event_id}
          onChange={(e) => setEvent_id(e.target.value)}
          placeholder='Enter the event id.'
          className='text-center'
          wrapperClassName='form-field w-full'
          labelClassName='text-center'
        />

        <button className='btn btn-primary w-full mt-auto' type='submit' disabled={loading}>
          {loading ? 'Looking up event...' : 'Find my Event'}
        </button>
        {error && <p className='text-error text-sm text-center'>{error}</p>}
      </form>

      <Modal isOpen={!!eventResult} onClose={() => setEventResult(null)} title="EVENT FOUND!">
        {eventResult && (
          <>
            <div className='invitation-field'>
              <span className='invitation-field-label'>Event Name</span>
              <span className='invitation-field-value'>{eventResult.name}</span>
            </div>
            <div className='invitation-field'>
              <span className='invitation-field-label'>Date</span>
              <span className='invitation-field-value'>{formatDate(eventResult.event_date)}</span>
            </div>
            <div className='invitation-field'>
              <span className='invitation-field-label'>Time</span>
              <span className='invitation-field-value'>{formatTime(eventResult.start_time)}</span>
            </div>
            <div className='invitation-field'>
              <span className='invitation-field-label'>Location</span>
              <span className='invitation-field-value'>{eventResult.location}</span>
            </div>
            <div className='invitation-field'>
              <span className='invitation-field-label'>Description</span>
              <span className='invitation-field-value'>{eventResult.description}</span>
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