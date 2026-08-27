import { useState, useEffect, useRef } from 'react'
import { lookupRsvp } from '../utils/lookupRSVP'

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
        <h2 className="text-lg font-medium text-center">FIND YOUR RSVP</h2>
        <p className="text-sm font-small text-center">
          Have a confirmation number?
        </p>

        <label className="form-control w-full">
          <div className="label">
            <span className="label-text p-2">CONFIRMATION NUMBER</span>
          </div>
          <input
            id="confirmation_number"
            value={confirmation_number}
            onChange={(e) => setConfirmation_number(e.target.value)}
            required
            type="text"
            placeholder="e.g. KD851XEA9"
            className="input input-bordered w-full"
          />
        </label>

				 <p className="label-text p-2">
          Your confirmation number is on your confirmation email just below the event name.
        </p>

          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
          {loading ? 'Looking up...' : 'Find my RSVP'}
        </button>
      </form>
			
      {error && <p style={{ color: 'red' }}>{error}</p>}

			{ rsvp && (
  			<dialog ref={modalRef} className="modal">
  				<div className="modal-box">
  					<form method="dialog">
  						<button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
  					</form>
  					<h3 className="text-lg font-medium text-center">RSVP FOUND!</h3>
  					
						<div className="stat">
							<div className="stat-title">Name</div>
							<div className="stat-value text-sm text-center">{rsvp.name}</div>
						</div>

						<div className="stat">
							<div className="stat-title">Email</div>
							<div className="stat-value text-sm text-center">{rsvp.email}</div>
						</div>

							<div className="stat">
							<div className="stat-title">Status</div>
							<div className="stat-value text-sm text-center">{rsvp.status}</div>
						</div>

							<div className="stat">
							<div className="stat-title">Event ID</div>
							<div className="stat-value text-sm text-center">{rsvp.event_id}</div>
						</div>

							<div className="stat">
							<div className="stat-title">Meal Preference</div>
							<div className="stat-value text-sm text-center">{rsvp.meal_preference}</div>
						</div>

          </div>
			
  			</dialog>
  		)}
      </>
  );
}