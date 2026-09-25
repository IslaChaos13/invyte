import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import FormField from '../common/FormField';
import MealField from './MealField';
import { STATUS_FILTERS, statusLabel } from './rsvpStatus';
import {
  buildRsvpChanges,
  getMealOptions,
  isStaleMeal,
  isValidMeal,
} from '../../utils/mealOptions';

export default function HostEditRsvpModal({ rsvp, isOpen, onClose, onSubmit }) {
  const [status, setStatus] = useState('confirmed');
  const [mealPreference, setMealPreference] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const options = rsvp?.has_meals ? getMealOptions(rsvp.meals) : [];

  useEffect(() => {
    if (!rsvp) return;
    const rsvpOptions = rsvp.has_meals ? getMealOptions(rsvp.meals) : [];
    setStatus(STATUS_FILTERS.includes(rsvp.status) ? rsvp.status : 'confirmed');
    // A saved meal the event no longer offers starts empty so it must be re-picked.
    setMealPreference(isStaleMeal(rsvp.meal_preference, rsvpOptions) ? '' : rsvp.meal_preference ?? '');
    setError('');
  }, [rsvp]);

  if (!rsvp) return null;

  const showMeal = options.length > 0 && status !== 'declined';
  const stale = isStaleMeal(rsvp.meal_preference, options) && !isValidMeal(mealPreference, options);
  const blocked =
    showMeal && !isValidMeal(mealPreference, options) && (status === 'confirmed' || stale);

  async function handleSubmit(e) {
    e.preventDefault();
    if (blocked) return;

    const changes = buildRsvpChanges(rsvp, { status, meal: mealPreference }, options);
    if (!Object.keys(changes).length) {
      onClose();
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit(changes);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit RSVP — ${rsvp.name}`}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormField id="host-rsvp-status" as="select" label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </FormField>
        {showMeal && (
          <MealField
            id="host-rsvp-meal"
            options={options}
            value={mealPreference}
            onChange={setMealPreference}
            required={status === 'confirmed'}
            stale={stale}
          />
        )}
        {error && <p className="text-error text-sm">{error}</p>}
        <div className="modal-actions flex justify-center gap-2 mt-4">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || blocked}>Save Changes</button>
        </div>
      </form>
    </Modal>
  );
}
