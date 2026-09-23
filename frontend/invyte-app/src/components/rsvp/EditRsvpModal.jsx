import { useEffect, useState } from "react";
import Modal from '../common/Modal'
import FormField from "../common/FormField";

export default function EditRsvpModal({ rsvp, isOpen, onClose, onSubmit }) {
  const [mealPreference, setMealPreference] = useState(rsvp?.meal_preference ?? "");
  const [status, setStatus] = useState(rsvp?.status ?? "confirmed");

  const hasMeals= !!rsvp?.hasMeals

  useEffect(() => {
    if (!rsvp) return;
    setMealPreference(rsvp.meal_preference ?? "");
    setStatus(rsvp.status);

  }, [rsvp]);

  if (!rsvp) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...(hasMeals ? { meal_preference: mealPreference } : {}),
      status,
    });
  };


  return (
    <Modal className='justify-center' isOpen={isOpen} onClose={onClose} title={`Edit RSVP — ${rsvp.name}`}>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <fieldset>
          {hasMeals && (
    <FormField
            id='meal-preference'
            label='Meal Preference'
            value={mealPreference}
            onChange={(e) => setMealPreference(e.target.value)}
          />

          )}
      

          <FormField
            id='rsvp-status'
            as='select'
            label='Status'
            value={status}
            onChange={(e) => setStatus(e.target.value)}>
            <option value="confirmed">Going</option>
            <option value="maybe">Maybe</option>
          </FormField>
        </fieldset>


        <div className="modal-actions flex justify-center gap-2 mt-4">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}