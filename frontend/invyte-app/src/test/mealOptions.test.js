import { describe, it, expect } from "vitest";
import {
	NO_MEAL,
	buildRsvpChanges,
	countMeals,
	getMealOptions,
	hasMealOptions,
	isStaleMeal,
	isValidMeal,
	mealForStatus,
} from "../utils/mealOptions";

describe("getMealOptions", () => {
	it("splits on commas, trims and drops empty entries", () => {
		expect(getMealOptions(" Popcorn, Candy ,, Drinks ,")).toEqual([
			"Popcorn",
			"Candy",
			"Drinks",
		]);
	});

	it("keeps 'and' inside an entry", () => {
		expect(getMealOptions("Popcorn, Candy and Drinks")).toEqual([
			"Popcorn",
			"Candy and Drinks",
		]);
	});

	it("cleans an array the same way", () => {
		expect(getMealOptions([" Chicken ", "", "  ", "Fish"])).toEqual(["Chicken", "Fish"]);
	});

	it.each([null, undefined, "", "  , ,"])("returns [] for %j", (raw) => {
		expect(getMealOptions(raw)).toEqual([]);
	});

	it("drops an option that collides with the No meal choice", () => {
		expect(getMealOptions(["Chicken", "no meal"])).toEqual(["Chicken"]);
	});
});

describe("hasMealOptions", () => {
	it("is true only for a non-empty cleaned list", () => {
		expect(hasMealOptions("Chicken")).toBe(true);
		expect(hasMealOptions(["Chicken"])).toBe(true);
		expect(hasMealOptions(" , ")).toBe(false);
		expect(hasMealOptions([])).toBe(false);
		expect(hasMealOptions(undefined)).toBe(false);
	});
});

describe("isValidMeal / isStaleMeal", () => {
	const options = ["Chicken", "Fish"];

	it("accepts an option and the No meal choice", () => {
		expect(isValidMeal("Fish", options)).toBe(true);
		expect(isValidMeal(NO_MEAL, options)).toBe(true);
		expect(isValidMeal("Beef", options)).toBe(false);
		expect(isValidMeal("", options)).toBe(false);
	});

	it("flags a saved value the event no longer offers", () => {
		expect(isStaleMeal("Beef", options)).toBe(true);
	});

	it("does not flag empty, current or No meal values", () => {
		expect(isStaleMeal("", options)).toBe(false);
		expect(isStaleMeal(null, options)).toBe(false);
		expect(isStaleMeal("Chicken", options)).toBe(false);
		expect(isStaleMeal(NO_MEAL, options)).toBe(false);
	});
});

describe("mealForStatus", () => {
	it("clears the meal for declined only", () => {
		expect(mealForStatus("declined", "Chicken")).toBeNull();
		expect(mealForStatus("confirmed", "Chicken")).toBe("Chicken");
		expect(mealForStatus("maybe", "")).toBe("");
	});
});

describe("countMeals", () => {
	const options = ["Chicken", "Fish"];

	it("counts confirmed and maybe RSVPs, ignoring declined and cancelled", () => {
		const rows = countMeals(
			[
				{ status: "confirmed", meal_preference: "Chicken" },
				{ status: "maybe", meal_preference: "Chicken" },
				{ status: "confirmed", meal_preference: NO_MEAL },
				{ status: "declined", meal_preference: "Fish" },
				{ status: "cancelled", meal_preference: "Fish" },
				{ status: "confirmed", meal_preference: null },
			],
			options,
		);
		expect(rows).toEqual([
			{ label: "Chicken", count: 2 },
			{ label: "Fish", count: 0 },
			{ label: NO_MEAL, count: 1 },
			{ label: "Not selected", count: 1 },
		]);
	});

	it("keeps a value the event no longer offers as its own row", () => {
		const rows = countMeals([{ status: "confirmed", meal_preference: "Beef" }], options);
		expect(rows).toContainEqual({ label: "Beef", count: 1 });
	});

	it("omits Not selected when everyone chose", () => {
		const rows = countMeals([{ status: "confirmed", meal_preference: "Fish" }], options);
		expect(rows.find((r) => r.label === "Not selected")).toBeUndefined();
	});
});

describe("buildRsvpChanges", () => {
	const options = ["Chicken", "Fish"];
	const saved = { status: "confirmed", meal_preference: "Chicken" };

	it("returns nothing when nothing changed", () => {
		expect(buildRsvpChanges(saved, { status: "confirmed", meal: "Chicken" }, options)).toEqual({});
	});

	it("sends only the meal when only the meal changed", () => {
		expect(buildRsvpChanges(saved, { status: "confirmed", meal: "Fish" }, options)).toEqual({
			meal_preference: "Fish",
		});
	});

	it("sends only the status when only the status changed", () => {
		expect(buildRsvpChanges(saved, { status: "maybe", meal: "Chicken" }, options)).toEqual({
			status: "maybe",
		});
	});

	it("clears a saved meal when the RSVP becomes declined", () => {
		expect(buildRsvpChanges(saved, { status: "declined", meal: "Chicken" }, options)).toEqual({
			status: "declined",
			meal_preference: null,
		});
	});

	it("does not send a meal clear when a declined RSVP has none saved", () => {
		const declined = { status: "declined", meal_preference: null };
		expect(buildRsvpChanges(declined, { status: "declined", meal: "" }, options)).toEqual({});
	});

	it("never sends a meal for an event without options", () => {
		expect(buildRsvpChanges(saved, { status: "confirmed", meal: "Fish" }, [])).toEqual({});
	});

	it("accepts the No meal choice", () => {
		expect(buildRsvpChanges(saved, { status: "confirmed", meal: NO_MEAL }, options)).toEqual({
			meal_preference: NO_MEAL,
		});
	});
});
