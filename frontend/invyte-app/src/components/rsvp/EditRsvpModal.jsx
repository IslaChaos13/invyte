import { useEffect, useState } from "react";
import Modal from '../common/Modal'
import FormField from "../common/FormField";

export default function EditRsvpModal({ rsvp, isOpen, onClose, onSubmit }) {
  const [mealPreference, setMealPreference] = useState(rsvp?.meal_preference ?? "");
  const [status, setStatus] = useState(rsvp?.status ?? "confirmed");
  const [isLocked, setIsLocked] = useState(rsvp?.status === 'no')
  

  useEffect(() => {
    console.log('rsvp prop:', rsvp);
    if (!rsvp) return;
    setMealPreference(rsvp.meal_preference);
    setStatus(rsvp.status);
    setIsLocked(rsvp.status === "no")
   
  }, [rsvp]);

  if (!rsvp) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ meal_preference: mealPreference, status });
  };

    const handleRsvpAgain = () => {
    setIsLocked(false);
    setStatus("yes");
  };

  return (
    <Modal className='justify-center' isOpen={isOpen} onClose={onClose} title={`Edit RSVP — ${rsvp.name}`}>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <fieldset disabled = {isLocked}>
        <FormField
        id='meal-preference'
          label='Meal Preference'
          value={mealPreference}
          onChange={(e) => setMealPreference(e.target.value)}
        />

        <FormField
        id='rsvp-status'
          as='select'
          label='Status'
          value={status} 
          onChange={(e) => setStatus(e.target.value)}>
          <option value="yes">Going</option>
          <option value="maybe">Maybe</option>
          <option value="no">Can't Go</option>
        </FormField>
        </fieldset>

        {status === 'no' && isLocked && (
           <div className="text-sm px-3 py-2" 
           style={{
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-error-content)',
            border: '1px solid var(--color-error)',
            color: 'var(--color-error)'
           }}>
            Sorry to see you can't make it! We'll mark your RSVP as declined.
          </div>
        )}

         {isLocked && (
          <div className="text-sm px-3 py-2 flex flex-col gap-2"
           style={{
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-base-200)',
            border: '1px solid var(--color-base-300)',
            color: 'var(--color-base-content)'
           }}
          >
            <span>This RSVP was marked as "Can't Go." To attend, you'll need to RSVP again.</span>
            <button
              type="button"
              className="btn btn-sm self-start"
              onClick={handleRsvpAgain}
            >
              RSVP Again
            </button>
          </div>
        )}

       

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