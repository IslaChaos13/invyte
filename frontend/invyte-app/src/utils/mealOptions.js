// Stored in rsvps.meal_preference when an attendee has chosen not to eat.
// It is never one of an event's own options.
export const NO_MEAL = 'No meal';

const isNoMealLabel = (value) => value.toLowerCase() === NO_MEAL.toLowerCase();

// Accepts the event's raw meal options (an array, or a string like
// "Popcorn, Candy and Drinks") and returns a clean array: comma-split, trimmed,
// empty entries dropped. A meal named like NO_MEAL is dropped so it cannot
// collide with the built-in choice.
export function getMealOptions(raw) {
	const parts = Array.isArray(raw) ? raw : String(raw ?? '').split(',');
	return parts
		.map((part) => String(part ?? '').trim())
		.filter((part) => part && !isNoMealLabel(part));
}

export function hasMealOptions(raw) {
	return getMealOptions(raw).length > 0;
}

// True when the value is one of the options or the "No meal" choice.
export function isValidMeal(value, options) {
	return value === NO_MEAL || options.includes(value);
}

// A saved meal that is set but no longer offered by the event.
export function isStaleMeal(saved, options) {
	return Boolean(saved) && !isValidMeal(saved, options);
}

// Declined RSVPs never keep a meal.
export function mealForStatus(status, meal) {
	return status === 'declined' ? null : meal;
}

// Meal totals for the attendee list. Counts confirmed and maybe RSVPs; declined
// and cancelled ones carry no meal. Order: event options, No meal, any legacy
// values no longer offered, then Not selected.
export function countMeals(rsvps, options) {
	const counts = new Map(options.map((option) => [option, 0]));
	counts.set(NO_MEAL, 0);
	let notSelected = 0;

	for (const rsvp of rsvps) {
		if (rsvp.status !== 'confirmed' && rsvp.status !== 'maybe') continue;
		const meal = rsvp.meal_preference;
		if (!meal) notSelected += 1;
		else counts.set(meal, (counts.get(meal) ?? 0) + 1);
	}

	const rows = [...counts].map(([label, count]) => ({ label, count }));
	if (notSelected > 0) rows.push({ label: 'Not selected', count: notSelected });
	return rows;
}

// Only the fields that differ from the saved RSVP, ready to send to the backend.
// Declined clears a saved meal (null); otherwise a meal is sent only when it
// changed to a non-empty value.
export function buildRsvpChanges(rsvp, { status, meal }, options) {
	const changes = {};
	if (status !== rsvp.status) changes.status = status;

	if (status === 'declined') {
		if (rsvp.meal_preference != null) changes.meal_preference = null;
	} else if (options.length && meal && meal !== (rsvp.meal_preference ?? '')) {
		changes.meal_preference = meal;
	}
	return changes;
}
