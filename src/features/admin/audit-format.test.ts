import { describe, expect, it } from "vitest";
import {
	actorName,
	endOfDayIct,
	humanize,
	startOfDayIct,
	summarizeAudit,
} from "./audit-format";
import type { AuditEntry } from "./types";

const entry = (overrides: Partial<AuditEntry>): AuditEntry => ({
	id: "a1",
	action: "COURSE_UPDATED",
	entityType: "COURSE",
	entityId: "course-1",
	entityLabel: null,
	metadata: null,
	actor: {
		id: "admin-1",
		email: "admin@example.com",
		firstName: null,
		lastName: null,
		role: "ADMIN",
	},
	createdAt: "2026-12-08T10:00:00.000Z",
	...overrides,
});

describe("summarizeAudit", () => {
	it.each<[string, Partial<AuditEntry>, string | null, string | null]>([
		[
			"account status",
			{
				action: "ACCOUNT_STATUS_CHANGED",
				metadata: { from: "ACTIVE", to: "SUSPENDED", reason: " Spam " },
			},
			"Active → Suspended",
			"Spam",
		],
		[
			"course status",
			{
				action: "COURSE_STATUS_CHANGED",
				metadata: { from: "DRAFT", to: "PUBLISHED" },
			},
			"Draft → Published",
			null,
		],
		[
			"course suspension",
			{
				action: "COURSE_STATUS_CHANGED",
				metadata: {
					fromSuspended: false,
					toSuspended: true,
					reason: "Copyright",
				},
			},
			"Course suspended",
			"Copyright",
		],
		[
			"course restore",
			{
				action: "COURSE_STATUS_CHANGED",
				metadata: { fromSuspended: true, toSuspended: false },
			},
			"Course restored",
			null,
		],
		[
			"report review",
			{
				action: "REPORT_REVIEWED",
				entityType: "REPORT",
				metadata: { status: "ACTION_TAKEN", reason: "Removed" },
			},
			"Marked action taken",
			"Removed",
		],
		[
			"security event",
			{
				action: "SECURITY_EVENT",
				entityType: "USER",
				metadata: { event: "SUSPENDED_LOGIN_ATTEMPT", email: "x@y.z" },
			},
			"Suspended login attempt",
			null,
		],
		[
			"course edit",
			{ metadata: { changedFields: ["title", "description"] } },
			"Changed title, description",
			null,
		],
		[
			"block reorder",
			{ metadata: { blockIds: ["b1", "b2", "b3"], parentModuleId: null } },
			"Reordered 3 blocks",
			null,
		],
		[
			"block create",
			{
				entityType: "COURSE_BLOCK",
				metadata: { courseId: "course-1", type: "QUIZ" },
			},
			"Added quiz block",
			null,
		],
		[
			"block delete",
			{ entityType: "COURSE_BLOCK", metadata: { courseId: "course-1" } },
			"Block deleted",
			null,
		],
		["no metadata", { action: "COURSE_CREATED" }, null, null],
		[
			"unknown shape",
			{ action: "GRADE_RELEASED", metadata: { quizId: "q1", attemptCount: 3 } },
			"Quiz id: q1 · Attempt count: 3",
			null,
		],
	])("summarizes %s", (_name, overrides, change, reason) => {
		expect(summarizeAudit(entry(overrides))).toEqual({ change, reason });
	});
});

describe("helpers", () => {
	it("humanizes enum values", () => {
		expect(humanize("SUSPENDED_SESSION_REVOKED")).toBe(
			"Suspended session revoked",
		);
	});

	it("falls back to the actor's email", () => {
		expect(actorName(entry({}).actor)).toBe("admin@example.com");
		expect(
			actorName({ ...entry({}).actor, firstName: "Ada", lastName: "Le" }),
		).toBe("Ada Le");
	});

	it("bounds a date to its ICT day", () => {
		expect(startOfDayIct("2026-12-08")).toBe("2026-12-08T00:00:00.000+07:00");
		expect(endOfDayIct("2026-12-08")).toBe("2026-12-08T23:59:59.999+07:00");
		expect(new Date(startOfDayIct("2026-12-08")).toISOString()).toBe(
			"2026-12-07T17:00:00.000Z",
		);
	});
});
