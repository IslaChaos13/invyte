import { useState, useEffect, useRef } from 'react'
import { lookupRsvp } from '../../utils/lookupRSVP'
import FormField from '../common/FormField'

export default function RSVPlookup() {
  const [confirmation_number, setConfirmation_number] = useState('');
  const [rsvp, setRsvp] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const modalRef = useRef(null);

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

	useEffect(() => {
		if (rsvp && modalRef.current) {
			modalRef.current.showModal();
		}
	}, [rsvp])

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
      onChange={(e)=> setConfirmation_number(e.target.value)}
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
			
      

			{ rsvp && (
  			<dialog ref={modalRef} className="modal">
  			
          <div className="modal-box">
  					<form method="dialog">
  						<button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
  					</form>
  					<h3 className="text-lg font-medium text-center text-primary">RSVP FOUND!</h3>
  					
						<div className="stat">
							<div className="stat-title text-info">NAME</div>
							<div className="stat-value text-sm text-center text-accent">{rsvp.name}</div>
						</div>

						<div className="stat">
							<div className="stat-title text-info">EMAIL</div>
							<div className="stat-value text-sm text-center text-accent">{rsvp.email}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-info">STATUS</div>
							<div className="stat-value text-sm text-center text-accent capitalize-first">{rsvp.status}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-info">EVENT ID</div>
							<div className="stat-value text-sm text-center text-accent">{rsvp.event_id}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-info">MEAL PREFERENCE</div>
							<div className="stat-value text-sm text-center text-accent">{rsvp.meal_preference}</div>
						</div>

          </div>
			
  			</dialog>
  		)}
      </>
  );
}