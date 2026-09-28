import { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import CreateEvent from "../pages/CreateEvent";
import { NO_CAPACITY_LIMIT } from "../utils/capacity";

vi.mock("../layouts/AppLayout", () => ({
	default: ({ children }) => <div>{children}</div>,
}));
vi.mock("../components/events/CohostPicker", () => ({ default: () => null }));

function Harness() {
	const [form, setForm] = useState({
		title: "Party",
		type: "Other",
		customType: "",
		date: "2030-01-01",
		start_time: "09:00",
		endTime: "10:00",
		location: "Base",
		hasCapacity: "no",
		capacity: "",
		hasMeals: "no",
		meals: [],
		attire: "",
		coHost: "",
		comments: "",
	});
	return (
		<MemoryRouter>
			<CreateEvent form={form} onChange={setForm} />
		</MemoryRouter>
	);
}

const question = "Does this event have a capacity limit?";
const capacityField = () => screen.queryByLabelText("Maximum capacity");

function sentCapacity(fetchMock) {
	const call = fetchMock.mock.calls.find(([url]) => url.endsWith("/events"));
	return call ? JSON.parse(call[1].body).capacity : undefined;
}

describe("Create Event capacity control", () => {
	let fetchMock;

	beforeEach(() => {
		fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ event: { id: 1, name: "Party", share_code: "abc" } }),
		});
		vi.stubGlobal("fetch", fetchMock);
	});

	it("defaults to No with the number field hidden", () => {
		render(<Harness />);
		expect(screen.getByText(question)).toBeInTheDocument();
		expect(screen.getByLabelText("No")).toBeChecked();
		expect(capacityField()).not.toBeInTheDocument();
	});

	it("shows the field on Yes and hides and clears it on No", async () => {
		const user = userEvent.setup();
		render(<Harness />);

		await user.click(screen.getByLabelText("Yes"));
		await user.type(capacityField(), "40");
		expect(capacityField()).toHaveValue(40);

		await user.click(screen.getByLabelText("No"));
		expect(capacityField()).not.toBeInTheDocument();

		await user.click(screen.getByLabelText("Yes"));
		expect(capacityField()).toHaveValue(null);
	});

	it.each(["", "0", "-3", "2.5"])(
		"blocks submit and shows an error for %j",
		async (value) => {
			const user = userEvent.setup();
			render(<Harness />);
			await user.click(screen.getByLabelText("Yes"));
			if (value) await user.type(capacityField(), value);
			await user.click(screen.getByRole("button", { name: "Create Event" }));

			expect(screen.getByRole("alert")).toBeInTheDocument();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);

	it("clears the error once the user edits the field", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByLabelText("Yes"));
		await user.click(screen.getByRole("button", { name: "Create Event" }));
		expect(screen.getByRole("alert")).toBeInTheDocument();

		await user.type(capacityField(), "5");
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});

	it("submits the typed number on Yes", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByLabelText("Yes"));
		await user.type(capacityField(), "40");
		await user.click(screen.getByRole("button", { name: "Create Event" }));

		expect(sentCapacity(fetchMock)).toBe(40);
	});

	it("submits the no-limit value on No, even after toggling", async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByLabelText("Yes"));
		await user.type(capacityField(), "40");
		await user.click(screen.getByLabelText("No"));
		await user.click(screen.getByRole("button", { name: "Create Event" }));

		expect(sentCapacity(fetchMock)).toBe(NO_CAPACITY_LIMIT);
	});
});
