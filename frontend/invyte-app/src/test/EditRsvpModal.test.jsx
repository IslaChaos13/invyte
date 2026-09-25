import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditRsvpModal from "../components/rsvp/EditRsvpModal";
import HostEditRsvpModal from "../components/rsvp/HostEditRsvpModal";
import { NO_MEAL } from "../utils/mealOptions";

vi.mock("../components/common/Modal", () => ({
	default: ({ children }) => <div>{children}</div>,
}));

const base = {
	id: 1,
	name: "Sam",
	status: "confirmed",
	meal_preference: "Chicken",
	has_meals: true,
	meals: ["Chicken", "Fish"],
};
const save = () => screen.getByRole("button", { name: "Save Changes" });

function setup(rsvp = base) {
	const onSubmit = vi.fn().mockResolvedValue();
	const onClose = vi.fn();
	render(<EditRsvpModal rsvp={rsvp} isOpen onClose={onClose} onSubmit={onSubmit} />);
	return { onSubmit, onClose };
}

describe("EditRsvpModal meal handling", () => {
	it("pre-fills the saved meal", () => {
		setup();
		expect(screen.getByRole("radio", { name: "Chicken" })).toBeChecked();
	});

	it("hides the field for an event without meal options", () => {
		setup({ ...base, has_meals: false, meals: [] });
		expect(screen.queryByText("Meal preference")).toBeNull();
	});

	it("sends only the changed meal", async () => {
		const { onSubmit } = setup();
		await userEvent.click(screen.getByRole("radio", { name: "Fish" }));
		await userEvent.click(save());
		expect(onSubmit).toHaveBeenCalledWith({ meal_preference: "Fish" });
	});

	it("does not call the backend when nothing changed", async () => {
		const { onSubmit, onClose } = setup();
		await userEvent.click(save());
		expect(onSubmit).not.toHaveBeenCalled();
		expect(onClose).toHaveBeenCalled();
	});

	it("blocks saving a stale meal until a valid one is picked", async () => {
		const { onSubmit } = setup({ ...base, meal_preference: "Beef" });
		expect(screen.getByText("Please choose a new meal")).toBeInTheDocument();
		expect(save()).toBeDisabled();

		await userEvent.click(screen.getByRole("radio", { name: "Fish" }));
		expect(screen.queryByText("Please choose a new meal")).toBeNull();
		expect(save()).toBeEnabled();
		await userEvent.click(save());
		expect(onSubmit).toHaveBeenCalledWith({ meal_preference: "Fish" });
	});

	it("accepts No meal as a replacement for a stale meal", async () => {
		setup({ ...base, meal_preference: "Beef" });
		await userEvent.click(screen.getByRole("radio", { name: NO_MEAL }));
		expect(save()).toBeEnabled();
	});

	it("requires a meal while Going", async () => {
		setup({ ...base, status: "maybe", meal_preference: null });
		expect(save()).toBeEnabled();
		await userEvent.selectOptions(screen.getByLabelText("Status"), "confirmed");
		expect(save()).toBeDisabled();
	});
});

describe("HostEditRsvpModal meal handling", () => {
	it("hides the meal field and clears the saved meal when set to Can't go", async () => {
		const onSubmit = vi.fn().mockResolvedValue();
		render(<HostEditRsvpModal rsvp={base} isOpen onClose={() => {}} onSubmit={onSubmit} />);
		await userEvent.selectOptions(screen.getByLabelText("Status"), "declined");
		expect(screen.queryByText("Meal preference")).toBeNull();
		await userEvent.click(save());
		expect(onSubmit).toHaveBeenCalledWith({ status: "declined", meal_preference: null });
	});

	it("blocks saving a stale meal", () => {
		render(
			<HostEditRsvpModal
				rsvp={{ ...base, meal_preference: "Beef" }}
				isOpen
				onClose={() => {}}
				onSubmit={() => {}}
			/>,
		);
		expect(save()).toBeDisabled();
	});
});
