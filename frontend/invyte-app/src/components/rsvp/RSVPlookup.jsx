import { useState, useEffect, useRef } from 'react'
import { lookupRsvp } from '../../utils/lookupRSVP'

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

        <label className="form-control w-full">
          <div className="label">
            <span className="label-text p-2 text-secondary">CONFIRMATION NUMBER</span>
          </div>
          <input
            id="confirmation_number"
            value={confirmation_number}
            onChange={(e) => setConfirmation_number(e.target.value)}
            required
            type="text"
            placeholder="e.g. INVYTE-XXXX-XXXX"
            className="input input-bordered w-full text-center"
          />
        </label>

				 <p className="label-text p-2 text-primary-content">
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
  					<h3 className="text-lg font-medium text-center text-primary">RSVP FOUND!</h3>
  					
						<div className="stat">
							<div className="stat-title text-secondary">NAME</div>
							<div className="stat-value text-sm text-center text-secondary-content">{rsvp.name}</div>
						</div>

						<div className="stat">
							<div className="stat-title text-secondary">EMAIL</div>
							<div className="stat-value text-sm text-center text-secondary-content">{rsvp.email}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-secondary">STATUS</div>
							<div className="stat-value text-sm text-center text-secondary-content">{rsvp.status.charAt(0).toUpperCase() + rsvp.status.slice(1)}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-secondary">EVENT ID</div>
							<div className="stat-value text-sm text-center text-secndary-content">{rsvp.event_id}</div>
						</div>

							<div className="stat">
							<div className="stat-title text-secondary">MEAL PREFERENCE</div>
							<div className="stat-value text-sm text-center text-secondary-content">{rsvp.meal_preference}</div>
						</div>

          </div>
			
  			</dialog>
  		)}
      </>
  );
}