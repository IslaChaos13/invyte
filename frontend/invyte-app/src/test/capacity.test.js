import { describe, it, expect } from "vitest";
import {
	NO_CAPACITY_LIMIT,
	isUnlimitedCapacity,
	validateCapacity,
} from "../utils/capacity";

describe("validateCapacity", () => {
	it.each(["1", "25", " 40 "])("accepts %j", (value) => {
		expect(validateCapacity(value)).toBe("");
	});

	it.each(["", "  ", undefined, "0", "-5", "2.5", "1e3", "abc"])(
		"rejects %j",
		(value) => {
			expect(validateCapacity(value)).not.toBe("");
		},
	);

	it("rejects the no-limit sentinel typed by hand", () => {
		expect(validateCapacity(String(NO_CAPACITY_LIMIT))).not.toBe("");
	});
});

describe("isUnlimitedCapacity", () => {
	it("recognises the sentinel as a number or string", () => {
		expect(isUnlimitedCapacity(NO_CAPACITY_LIMIT)).toBe(true);
		expect(isUnlimitedCapacity(String(NO_CAPACITY_LIMIT))).toBe(true);
	});

	it("does not flag real capacities or empty values", () => {
		expect(isUnlimitedCapacity(50)).toBe(false);
		expect(isUnlimitedCapacity(null)).toBe(false);
	});
});
