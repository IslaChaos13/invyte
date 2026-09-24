import { useState, useEffect } from 'react'
import { lookupRsvp } from '../../utils/lookupRSVP'
import FormField from '../common/FormField'
import Modal from '../common/Modal'
import { other } from '../../assets/assetindex'
import { useEvent } from '../../context/EventContext'
import { statusLabel } from './rsvpStatus'


export default function RSVPlookup() {
  const [confirmation_number, setConfirmation_number] = useState('');
  const [rsvp, setRsvp] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { event, loading: eventLoading, fetchEvent } = useEvent();

  async function handleLookup(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setRsvp(null);

    try {
      const result = await lookupRsvp(confirmation_number);

      if (!result) {
        setError('No RSVP found with those details.');
      } else {
        setRsvp(result);
      }
    } catch (err) {
      setError('Unable to look up RSVP.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=> {
    if(rsvp?.event_id){
      fetchEvent(rsvp.event_id)
    }
  }, [rsvp, fetchEvent])

  return (
    <>
      <form onSubmit={handleLookup} className="flex-1 w-full space-y-3">
        <h2 className="text-lg font-medium text-center text-primary">FIND YOUR RSVP</h2>
        <p className="text-sm font-small text-center">
          Have a confirmation number?
        </p>

        <FormField
          label='Confirmation Number'
          id='confirmation_number'
          type='text'
          value={confirmation_number}
          onChange={(e) => setConfirmation_number(e.target.value)}
          placeholder='e.g. INVYTE-XXXX-XXXX'
          className='input input-bordered w-full text-center'
        />

        <p className="label-text p-2 text-secondary">
          Your confirmation number is on your confirmation email just below the event name.
        </p>

        <button className="btn btn-primary w-full" type="submit" disabled={loading}>
          {loading ? 'Looking up...' : 'Find my RSVP'}
        </button>
        {error && <p className='text-error text-sm text-center'>{error}</p>}
      </form>


    <Modal isOpen={!!rsvp} onClose={() => setRsvp(null)} >
  {rsvp && (
    <div className="invitation-preview">
      <div className="invitation-card">
        
        <div className="invitation-ornament"><img src ={other} alt='Other'/></div>
        <p className="invitation-eyebrow">Guest</p>
        <h3 className="invitation-title">{rsvp.name}</h3>
        <div className="invitation-divider" style={{ background: 'var(--brand-accent)' }} />

        <div className="invitation-notes">
          <div className="invitation-field">
            <span className="invitation-field-label">Email </span>
            <span className="invitation-field-value">{rsvp.email}</span>
          </div>
          <div className="invitation-field">
            <span className="invitation-field-label">Status </span>
            <span className="invitation-field-value">{statusLabel(rsvp.status)}</span>
          </div>
          <div className="invitation-field">
            <span className="invitation-field-label">Event ID </span>
            <span className="invitation-field-value">{rsvp.event_id}</span>
            <span className='invitatoin-field-value'>{eventLoading ? 'Loading...' : (event?.name ?? 'Unknown event')}</span>
          </div>
          <div className="invitation-field">
            <span className="invitation-field-label">Meal Preference </span>
            <span className="invitation-field-value">{rsvp.meal_preference}</span>
          </div>
        </div>
      </div>
    </div>
  )}
</Modal>
    </>
  );
}