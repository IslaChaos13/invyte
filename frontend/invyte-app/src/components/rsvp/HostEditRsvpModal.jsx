import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import FormField from '../common/FormField';
import { STATUS_FILTERS } from './rsvpStatus';

export default function HostEditRsvpModal({ rsvp, isOpen, onClose, onSubmit }) {
  const [status, setStatus] = useState('confirmed');
  const [mealPreference, setMealPreference] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!rsvp) return;
    setStatus(STATUS_FILTERS.includes(rsvp.status) ? rsvp.status : 'confirmed');
    setMealPreference(rsvp.meal_preference ?? '');
    setError('');
  }, [rsvp]);

  if (!rsvp) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit({ status, meal_preference: mealPreference });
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
          <option value="confirmed">Confirmed</option>
          <option value="maybe">Maybe</option>
          <option value="declined">Declined</option>
        </FormField>
        <FormField id="host-rsvp-meal" label="Meal Preference" value={mealPreference} onChange={(e) => setMealPreference(e.target.value)} />
        {error && <p className="text-error text-sm">{error}</p>}
        <div className="modal-actions flex justify-center gap-2 mt-4">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>Save Changes</button>
        </div>
      </form>
    </Modal>
  );
}
