import { NO_MEAL } from '../../utils/mealOptions';

const RADIO_MAX_OPTIONS = 4;

// "Meal preference" input shared by the RSVP form and both edit modals.
// Radios for 4 or fewer event options, a dropdown for more. The "No meal" choice
// is always offered and does not count toward that limit. Renders nothing when
// the event has no options.
export default function MealField({
  id,
  label = 'Meal preference',
  options,
  value,
  onChange,
  required = false,
  stale = false,
  className = '',
}) {
  if (!options.length) return null;

  const choices = [...options, NO_MEAL];
  const useRadios = options.length <= RADIO_MAX_OPTIONS;

  // Radios sit outside .form-field, whose input rule styles every input as a text box.
  if (useRadios) {
    return (
      <div className={`meal-radio-group ${className}`}>
        <fieldset aria-required={required || undefined}>
          <legend>{label}</legend>
          <div className='meal-radio-options'>
            {choices.map((choice) => (
              <label key={choice}>
                <input
                  type='radio'
                  name={id}
                  className='radio radio-sm'
                  value={choice}
                  checked={value === choice}
                  onChange={() => onChange(choice)}
                />
                {choice}
              </label>
            ))}
          </div>
        </fieldset>
        {stale && <span className='field-error'>Please choose a new meal</span>}
      </div>
    );
  }

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value=''>Select a meal</option>
        {choices.map((choice) => (
          <option key={choice} value={choice}>{choice}</option>
        ))}
      </select>
      {stale && <span className='field-error'>Please choose a new meal</span>}
    </div>
  );
}
