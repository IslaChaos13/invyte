import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import FormField from '../common/FormField'
import { useAuth } from '../../context/AuthContext'
import { useEvent } from '../../context/EventContext'
import { formatDate, formatTime } from '../../utils/dateTimeFormatters'
import { BASE_URL } from '../../api/auth';
import { exportToIcs } from '../../utils/exportToIcs';
import { getMealOptions, isValidMeal } from '../../utils/mealOptions';
import MealField from './MealField';


const STATUS_OPT = {
  yes: 'confirmed',
  maybe: 'maybe',
  no: 'declined'
};

export default function RSVPForm() {
  const { eventId } = useParams();
  const { event, fetchEvent } = useEvent();
  const { user, loading: authLoading } = useAuth();

  const [status, setStatus] = useState('yes');
  const [hasGuests, setHasGuests] = useState('no')
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mealPreference, setMealPreference] = useState('');
  const [guests, setGuests] = useState([{ name: '', mealPreference: '' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [confirmationNumber, setConfirmationNumber] = useState('');



  const navigate = useNavigate();

  useEffect(() => {
    fetchEvent(eventId);
  }, [eventId, fetchEvent])

  useEffect(() => {
  if (!authLoading && !user) {
    navigate(`/login?redirect=/events/${eventId}/rsvp`);
  }
}, [authLoading, user, eventId, navigate]);

  useEffect(() => {
    if (user) {
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');
      setName((prev) => prev || fullName);
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  if (authLoading || !user){
    return (
      <div className='flex items-center justify-center min-h-screen w-full bg-base-200 p-4'>
        <span className='loading loading-spinner loading-lg'/>
      </div>
    )
  }

  const mealOptions = event?.has_meals ? getMealOptions(event.meals) : [];

  const updateGuest = (i, field, value) => {
    const next = [...guests];
    next[i] = { ...next[i], [field]: value };
    setGuests(next);
  };

  const addGuest = () => setGuests([...guests, { name: '', mealPreference: '' }]);
  const removeGuest = (i) =>
    setGuests(guests.filter((_, idx) => idx !== i));

  const postRsvp = async (payload) => {
    const res = await fetch(`${BASE_URL}/rsvps/event/${eventId}`, {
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

    // Going requires a meal, Maybe makes it optional, and Can't go hides it.
    if (mealOptions.length && status !== 'no') {
      const mealOk = (meal) => isValidMeal(meal, mealOptions);
      const needsMeal = status === 'yes';
      if ((needsMeal || mealPreference) && !mealOk(mealPreference)) {
        setError('Please select a meal.');
        return;
      }
      if (needsMeal && hasGuests === 'yes' &&
          guests.some((g) => g.name.trim() && !mealOk(g.mealPreference))) {
        setError("Please select a meal for each guest.");
        return;
      }
    }

    setSaving(true);
    try {
      const result = await postRsvp({
        user_id: user?.id,
        name: name.trim(),
        email: email.trim(),
        status: STATUS_OPT[status],
        meal_preference: mealOptions.length && status !== 'no' ? (mealPreference || undefined) : undefined
      });

      if (status === 'yes') {
        const validGuests = guests.filter(g => g.name.trim());
        for (const guest of validGuests) {
          await postRsvp({
            user_id: user?.id,
            name: guest.name.trim(),
            email: email.trim(),
            status: STATUS_OPT[status],
            meal_preference: mealOptions.length ? (guest.mealPreference || undefined) : undefined
          });
        }
      }

      setConfirmationNumber(result.rsvp.confirmation_number);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong submitting your RSVP.');
    } finally {
      setSaving(false);
    }
  };
  if (submitted) {
    return (
      <div className='flex items-center justify-center min-h-screen w-full bg-base-300 p-4'>
          	
        <div className='card w-full max-w-3xl bg-base-200 shadow-xl p-6 flex flex-col items-center text-center gap-2'>
          <div className='rsvp-back'>
            <Link className="back-link" to={`/users/${user.id}`}>
              ‹ Back to Dashboard
            </Link>
          </div>
          <h1 className='text-primary font-bold text-2xl'>RSVP Confirmed</h1>
          <p className='text-secondary font-semibold'>Confirmation Number: {confirmationNumber}</p>
          <p>Keep this number for your records.</p>
                <button type='button' className='btn btn-outline btn-primary' onClick={()=>exportToIcs(event, `${event?.name || 'event'}.ics`)}>Download Calendar</button>
        </div>
      </div>
    );
  }

  return (
    <>

      <div className='flex items-center justify-center min-h-screen w-full bg-base-200 p-4'>
        <form className='card w-full max-w-3xl bg-base-300 shadow-xl p-6 flex flex-col space-y-3' onSubmit={submit}>

          <div className='rsvp-back'>
            <Link className="back-link" to={`/users/${user.id}`}>
              ‹ Back to Dashboard
            </Link>
          </div>
          <div className='bg-base-100 rounded-box shadow p-6 flex flex-col items-center text-center gap-2'>
            <h1 className='text-center text-primary font-bold text-2xl'>{event?.name}</h1>
            <p className='text-center text-secondary font-semibold'>Date: {formatDate(event?.event_date)} </p>
            <p className='text-center text-secondary font-semibold'>Time:  {formatTime(event?.start_time)}</p>
            <p className='text-center text-secondary font-semibold'>Location: {event?.location}</p>
            <p className='text-center text-secondary font-semibold'>Description: {event?.description} </p>
          </div>


          <FormField
            id='rsvp-name'
            label='Name'
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
          />
          <FormField
            id='rsvp-email'
            label='Email'
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
          />
          <div className='meal-radio-group'>
            <fieldset>
              <legend>Are you going?</legend>
              <div className='meal-radio-options'>
                {[['yes', 'Going'], ['maybe', 'Maybe'], ['no', "Can't go"]].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type='radio'
                      name='rsvp-status'
                      className='radio radio-sm'
                      value={value}
                      checked={status === value}
                      onChange={() => setStatus(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {status !== 'no' && (
            <MealField
              id='rsvp-meal'
              options={mealOptions}
              value={mealPreference}
              onChange={setMealPreference}
              required={status === 'yes'}
            />
          )}

          {status === 'yes' && (
            <div>
<div className='meal-radio-group'>
                <fieldset>
                  <legend>Are you bringing any guests?</legend>
                  <div className='meal-radio-options'>
                    {[['no', 'No'], ['yes', 'Yes']].map(([value, label]) => (
                      <label key={value}>
                        <input
                          type='radio'
                          name='rsvp-has-guests'
                          className='radio radio-sm'
                          value={value}
                          checked={hasGuests === value}
                          onChange={() => setHasGuests(value)}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              {hasGuests === 'yes' && (
                <>
                  {guests.map((g, i) => (
                    <div key={i} className='flex items-center gap-2'>
                      <FormField
                        id={`rsvp-guest-name-${i}`}
                        type="text"
                        value={g.name}
                        onChange={(e) => updateGuest(i, 'name', e.target.value)}
                        placeholder="Guest's Name"
                        className='flex-1'
                      />
                      <MealField
                        id={`rsvp-guest-meal-${i}`}
                        label="Guest's meal preference"
                        options={mealOptions}
                        value={g.mealPreference}
                        onChange={(value) => updateGuest(i, 'mealPreference', value)}
                        required
                        className='flex-1'
                      />
                      {guests.length > 1 && (
                        <button type='button' onClick={() => removeGuest(i)} className='edit-link shrink-0'>- Remove</button>
                      )}
                    </div>
                  ))}

                  <button type='button' onClick={addGuest} className='edit-link shrink-0'> + Add Guest</button>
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