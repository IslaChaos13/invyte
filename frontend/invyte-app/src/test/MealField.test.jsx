import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MealField from "../components/rsvp/MealField";
import { NO_MEAL } from "../utils/mealOptions";

const props = { id: "meal", value: "", onChange: () => {} };

describe("MealField", () => {
	it("renders nothing when the event has no meal options", () => {
		const { container } = render(<MealField {...props} options={[]} />);
		expect(container).toBeEmptyDOMElement();
	});

	it("uses radios for 4 or fewer options, with none preselected", () => {
		render(<MealField {...props} options={["A", "B", "C", "D"]} />);
		expect(screen.getAllByRole("radio")).toHaveLength(5);
		expect(screen.getAllByRole("radio").some((r) => r.checked)).toBe(false);
		expect(screen.queryByRole("combobox")).toBeNull();
	});

	it("uses a dropdown for more than 4 options, starting on the placeholder", () => {
		render(<MealField {...props} options={["A", "B", "C", "D", "E"]} />);
		const select = screen.getByRole("combobox", { name: "Meal preference" });
		expect(select).toHaveValue("");
		expect(screen.getByRole("option", { name: "Select a meal" })).toBeInTheDocument();
		expect(screen.getByRole("option", { name: NO_MEAL })).toBeInTheDocument();
	});

	it("does not count No meal toward the radio limit", () => {
		render(<MealField {...props} options={["A", "B", "C", "D"]} />);
		expect(screen.getByRole("radio", { name: NO_MEAL })).toBeInTheDocument();
	});

	it("reports the chosen meal", async () => {
		const onChange = vi.fn();
		render(<MealField {...props} options={["A", "B"]} onChange={onChange} />);
		await userEvent.click(screen.getByRole("radio", { name: "B" }));
		expect(onChange).toHaveBeenCalledWith("B");
	});

	it("shows the stale prompt", () => {
		render(<MealField {...props} options={["A"]} stale />);
		expect(screen.getByText("Please choose a new meal")).toBeInTheDocument();
	});
});
