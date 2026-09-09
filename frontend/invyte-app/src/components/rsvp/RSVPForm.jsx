import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import FormField from '../common/FormField'
import { useAuth } from '../../context/AuthContext'
import { useEvent } from '../../context/EventContext'

const BASE_URL = 'http://localhost:8000/api';

const STATUS_OPT = {
  yes: 'confirmed',
  maybe: 'maybe',
  no: 'declined'
};

export default function RSVPForm() {
  const { eventId } = useParams();
  const { event, fetchEvent} = useEvent();
  const { user, loading: authLoading } = useAuth();

  const [status, setStatus] = useState('yes');
  const [hasGuests, setHasGuests] = useState('no')
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mealPreference, setMealPreference] = useState('');
  const [guests, setGuests] = useState(['']);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(()=> {
    fetchEvent(eventId);
  }, [eventId, fetchEvent])

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);


  const updateGuest = (i, value) => {
    const next = [...guests];
    next[i] = value;
    setGuests(next);
  };

  const addGuest = () => setGuests([...guests, '']);
  const removeGuest = (i) =>
    setGuests(guests.filter((_, idx) => idx !== i));

  const postRsvp = async (payload) => {
    const res = await fetch(`${BASE_URL}/rsvp/events/${eventId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || `Request failed (${res.status})`);
    }

    return res.json();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    setSaving(true);
    try {
      await postRsvp({
        name: name.trim(),
        email: email.trim(),
        status: STATUS_OPT[status],
        meal_preference: mealPreference || undefined
      });

      if (status === 'yes') {
        const guestNames = guests.map(g => g.trim()).filter(Boolean);
        for (const guestName of guestNames) {
          await postRsvp({
            name: guestName,
            email: email.trim(),
            status: STATUS_OPT[status]
          });
        }
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong submitting your RSVP.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
    
      <div className='flex items-center justify-center min-h-screen w-full bg-base-300 p-4'>
        <form className='card w-full max-w-3xl bg-base-200 shadow-xl p-6 flex flex-col space-y-3' onSubmit={submit}>
  
      {/*TO DO: EVENT INFORMATION IS NOT PULLING FROM EVENT CONTEXT*/}
      
      <div>
        <h1>{event?.title}</h1>
        <p> {event?.date} - {event?.time}</p>
        <p> {event?.location}</p>
      </div> 
    

          <FormField
            label='Name'
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
          />
          <FormField
            label='Email'
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
          />
          <div>
            <p>Are you going? </p>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="yes">Going</option>
              <option value="maybe">Maybe</option>
              <option value="no">Can't go</option>
            </select>
          </div>

          {status === 'yes' && (
            <div>
              <FormField
                type="text"
                value={mealPreference}
                onChange={(e) => setMealPreference(e.target.value)}
                placeholder="Meal Preference (optional)"
              />

              <p>Are you bringing any guests?</p>
              <select value={hasGuests} onChange={(e) => setHasGuests(e.target.value)}>
                <option value='no'>No</option>
                <option value='yes'>Yes</option>
              </select>

              {hasGuests === 'yes' && (
                <>
                  {guests.map((g, i) => (
                    <div key={i}>
                      <FormField
                        type="text"
                        value={g}
                        onChange={(e) => updateGuest(i, e.target.value)}
                        placeholder="Guest's Name"
                      />
                      {guests.length > 1 && (
                        <button type='button' onClick={() => removeGuest(i)}>- Remove</button>
                      )}
                    </div>
                  ))}

                  <button type='button' onClick={addGuest}> + Add Guest</button>
                </>
              )}

            </div>
          )}

          {error && <p className="text-sm text-error text-center">{error}</p>}

          <button type='submit' className='btn-primary' disabled={saving || authLoading}>
            {saving ? 'Saving...' : 'Submit RSVP'}
          </button>

        </form>

      </div>

    </>
  );
}