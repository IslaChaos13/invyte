import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { EventProvider, useEvent } from "../context/EventContext";

afterEach(() => vi.restoreAllMocks());

describe("EventContext updateRsvp", () => {
	it("updates the host's attendee list without refetching", async () => {
		const original = { id: 5, status: "confirmed", meal_preference: "Chicken" };
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce({ ok: true, json: async () => ({ rsvps: [original] }) })
				.mockResolvedValueOnce({
					ok: true,
					json: async () => ({ rsvp: { ...original, meal_preference: "Fish" } }),
				}),
		);

		const { result } = renderHook(() => useEvent(), { wrapper: EventProvider });
		await act(() => result.current.fetchEventRsvps(1));
		expect(result.current.eventRsvps[0].meal_preference).toBe("Chicken");

		await act(() => result.current.updateRsvp(5, { meal_preference: "Fish" }));
		expect(result.current.eventRsvps[0].meal_preference).toBe("Fish");
		expect(fetch).toHaveBeenCalledTimes(2);
	});
});
