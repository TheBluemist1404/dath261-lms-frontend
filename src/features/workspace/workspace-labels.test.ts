import { describe, expect, it } from "vitest";
import { workspaceVisibility } from "./workspace-labels";

describe("workspaceVisibility", () => {
	it("keeps the personal workspace private", () => {
		expect(workspaceVisibility({ type: "PERSONAL", memberCount: 1 })).toBe(
			"private",
		);
	});

	it("treats an additional workspace as private until members are added", () => {
		expect(workspaceVisibility({ type: "COLLABORATIVE", memberCount: 1 })).toBe(
			"private",
		);
		expect(workspaceVisibility({ type: "COLLABORATIVE", memberCount: 2 })).toBe(
			"shared",
		);
	});
});
