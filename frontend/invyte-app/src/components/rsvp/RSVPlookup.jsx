import { useState } from 'react'
import { lookupRsvp } from '../../utils/lookupRSVP'
import FormField from '../common/FormField'
import Modal from '../common/Modal'


export default function RSVPlookup() {
  const [confirmation_number, setConfirmation_number] = useState('');
  const [rsvp, setRsvp] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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


      <Modal className='text-success' isOpen={!!rsvp} onClose={() => setRsvp(null)} title="RSVP FOUND!">
        {rsvp && (
          <>
            <div className="stat">
              <div className="text-info text-primary">NAME</div>
              <div className="text-sm text-center text-secondary">{rsvp.name}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">EMAIL</div>
              <div className="text-sm text-center text-secondary">{rsvp.email}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">STATUS</div>
              <div className="text-sm text-center text-secondary capitalize-first">{rsvp.status}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">EVENT ID</div>
              <div className="text-sm text-center text-secondary">{rsvp.event_id}</div>
            </div>

            <div className="stat">
              <div className="text-info text-primary">MEAL PREFERENCE</div>
              <div className="text-sm text-center text-secondary">{rsvp.meal_preference}</div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}