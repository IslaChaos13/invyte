import { useEffect, useState } from "react";
import Modal from '../common/Modal'
import FormField from "../common/FormField";
import MealField from "./MealField";
import {
  buildRsvpChanges,
  getMealOptions,
  isStaleMeal,
  isValidMeal,
} from "../../utils/mealOptions";

// Starts empty when the saved meal is no longer offered, so the attendee must re-pick.
function initialMeal(saved, options) {
  const meal = saved ?? "";
  return isStaleMeal(meal, options) ? "" : meal;
}

// onSubmit(changes) receives only the fields that changed.
export default function EditRsvpModal({ rsvp, isOpen, onClose, onSubmit }) {
  const [mealPreference, setMealPreference] = useState("");
  const [status, setStatus] = useState(rsvp?.status ?? "confirmed");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const options = rsvp?.has_meals ? getMealOptions(rsvp.meals) : [];

  useEffect(() => {
    if (!rsvp) return;
    const rsvpOptions = rsvp.has_meals ? getMealOptions(rsvp.meals) : [];
    setMealPreference(initialMeal(rsvp.meal_preference, rsvpOptions));
    setStatus(rsvp.status);
    setError("");
  }, [rsvp]);

  if (!rsvp) return null;

  const showMeal = options.length > 0 && status !== "declined";

  // Attending requires a meal; a stale saved meal must be replaced whatever the status.
  const needsChoice = (saved, current, currentStatus) =>
    !isValidMeal(current, options) &&
    (currentStatus === "confirmed" || isStaleMeal(saved, options));

  const mainBlocked = showMeal && needsChoice(rsvp.meal_preference, mealPreference, status);
  const blocked = mainBlocked;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blocked) return;

    const changes = buildRsvpChanges(rsvp, { status, meal: mealPreference }, options);
    if (!Object.keys(changes).length) {
      onClose();
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit(changes);
    } catch (err) {
      setError(err.message || "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal className='justify-center' isOpen={isOpen} onClose={onClose} title={`Edit RSVP — ${rsvp.name}`}>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <fieldset>
          <FormField
            id='rsvp-status'
            as='select'
            label='Status'
            value={status}
            onChange={(e) => setStatus(e.target.value)}>
            <option value="confirmed">Going</option>
            <option value="maybe">Maybe</option>
          </FormField>

          {showMeal && (
            <MealField
              id='meal-preference'
              options={options}
              value={mealPreference}
              onChange={setMealPreference}
              required={status === "confirmed"}
              stale={isStaleMeal(rsvp.meal_preference, options) && !isValidMeal(mealPreference, options)}
            />
          )}

        </fieldset>

        {error && <p className="text-error text-sm">{error}</p>}

        <div className="modal-actions flex justify-center gap-2 mt-4">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || blocked}>
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}
