import { HttpResponse, http } from "msw";
import type {
	AdminReport,
	AdminReportItem,
	AuditAction,
	AuditEntityType,
	PagedResponse,
	PlatformStats,
	ReportHistoryAction,
	UpdateCourseSuspensionInput,
	UpdateReportStatusInput,
	UpdateUserStatusInput,
} from "../types";
import { mockAdminDb } from "./mock-db";

// Mock of api/moderation.api.ts, mirroring the backend admin routes and shapes:
// users and courses (BE PR #36), report review (BE PR #43) and platform
// stats (BE PR #51).

const api = (path: string) => `*/api${path}`;

function error(statusCode: number, message: string) {
	return HttpResponse.json({ statusCode, message }, { status: statusCode });
}

function record(
	report: AdminReport,
	action: ReportHistoryAction,
	reasonRecorded: string | null,
) {
	report.history.push({
		id: `${report.id}-${action.toLowerCase()}`,
		action,
		actor: mockAdminDb.admin,
		createdAt: new Date().toISOString(),
		reasonRecorded,
	});
}

/** BE PR #43 lists reports without the message detail and history. */
function toItem({
	message: _message,
	history: _history,
	...item
}: AdminReport): AdminReportItem {
	return item;
}

/**
 * BE PR #43 shows a suspension in the history of reports on that target:
 * course suspensions on COURSE reports, account suspensions on USER reports.
 */
function recordSuspension(
	type: "COURSE" | "USER",
	targetId: string,
	reason: string | undefined,
) {
	for (const report of mockAdminDb.reports) {
		if (report.target.type === type && report.target.id === targetId) {
			record(
				report,
				type === "COURSE" ? "COURSE_SUSPENDED" : "USER_SUSPENDED",
				reason?.trim() || null,
			);
		}
	}
}

/** BE PR #55: real admin actions write an audit entry, newest first. */
function audit(
	action: AuditAction,
	entityType: AuditEntityType,
	entityId: string,
	entityLabel: string | null,
	metadata: Record<string, unknown>,
) {
	mockAdminDb.audit.unshift({
		id: `audit-${Date.now()}-${mockAdminDb.audit.length}`,
		action,
		entityType,
		entityId,
		entityLabel,
		metadata,
		actor: mockAdminDb.auditAdmin,
		createdAt: new Date().toISOString(),
	});
}

/** GET /admin/audit-logs filters (BE PR #55). */
function filterAudit(request: Request) {
	const params = new URL(request.url).searchParams;
	const action = params.get("action");
	const entityType = params.get("entityType");
	const actor = params.get("actor")?.trim().toLocaleLowerCase();
	const from = params.get("from");
	const to = params.get("to");
	return mockAdminDb.audit.filter((entry) => {
		const time = new Date(entry.createdAt).getTime();
		const who =
			`${entry.actor.email} ${entry.actor.firstName ?? ""} ${entry.actor.lastName ?? ""}`.toLocaleLowerCase();
		return (
			(!action || entry.action === action) &&
			(!entityType || entry.entityType === entityType) &&
			(!actor || who.includes(actor)) &&
			(!from || time >= new Date(from).getTime()) &&
			(!to || time <= new Date(to).getTime())
		);
	});
}

/** BE PR #36 paging: page and pageSize default to 1 and 20. */
function paged<T>(request: Request, all: T[]): PagedResponse<T> {
	const params = new URL(request.url).searchParams;
	const page = Number(params.get("page") ?? 1);
	const pageSize = Number(params.get("pageSize") ?? 20);
	const start = (page - 1) * pageSize;
	return {
		items: all.slice(start, start + pageSize),
		page,
		pageSize,
		total: all.length,
	};
}

/** BE PR #51 AdminService.getStats, computed from the mock lists. */
function platformStats(): PlatformStats {
	const { users, courses, activity } = mockAdminDb;
	const countRole = (role: string) =>
		users.filter((user) => user.role === role).length;
	const published = courses.filter((c) => c.status === "PUBLISHED").length;
	const draft = courses.filter((c) => c.status === "DRAFT").length;
	const { active, completed, left } = activity.enrollments;
	return {
		users: {
			total: users.length,
			students: countRole("STUDENT"),
			lecturers: countRole("LECTURER"),
			admins: countRole("ADMIN"),
			suspended: users.filter((user) => user.status === "SUSPENDED").length,
		},
		courses: {
			total: published + draft,
			published,
			draft,
			suspended: courses.filter((course) => course.isSuspended).length,
		},
		enrollments: { total: active + completed + left, active, completed, left },
		completionRate:
			active + completed === 0 ? 0 : completed / (active + completed),
		averageQuizScore: activity.averageQuizScore,
		generatedAt: new Date().toISOString(),
	};
}

const reportStatuses = new Set(["PENDING", "DISMISSED", "ACTION_TAKEN"]);

export const adminHandlers = [
	http.get(api("/admin/audit-logs"), ({ request }) => {
		const params = new URL(request.url).searchParams;
		const from = params.get("from");
		const to = params.get("to");
		if (from && to && new Date(from) > new Date(to))
			return error(400, "`from` must not be after `to`.");
		return HttpResponse.json(paged(request, filterAudit(request)));
	}),

	http.get(api("/admin/stats"), () => HttpResponse.json(platformStats())),

	http.get(api("/admin/reports"), ({ request }) => {
		// BE PR #43 validates `status` against ReportStatus (400 otherwise).
		const status = new URL(request.url).searchParams.get("status");
		if (status !== null && !reportStatuses.has(status))
			return error(
				400,
				"status must be one of the following values: PENDING, DISMISSED, ACTION_TAKEN",
			);
		const reports = status
			? mockAdminDb.reports.filter((report) => report.status === status)
			: mockAdminDb.reports;
		return HttpResponse.json(paged(request, reports.map(toItem)));
	}),

	http.get(api("/admin/reports/:reportId"), ({ params }) => {
		const report = mockAdminDb.reports.find(
			(entry) => entry.id === params.reportId,
		);
		return report ? HttpResponse.json(report) : error(404, "Report not found.");
	}),

	http.patch(
		api("/admin/reports/:reportId/status"),
		async ({ params, request }) => {
			const body = (await request.json()) as Partial<UpdateReportStatusInput>;
			const reason = body.reason?.trim();
			if (
				(body.status !== "DISMISSED" && body.status !== "ACTION_TAKEN") ||
				!reason
			)
				return error(400, "Invalid request body.");
			const report = mockAdminDb.reports.find(
				(entry) => entry.id === params.reportId,
			);
			if (!report) return error(404, "Report not found.");
			if (report.status !== "PENDING")
				return error(409, "This report has already been reviewed.");
			report.status = body.status;
			record(report, body.status, reason);
			audit("REPORT_REVIEWED", "REPORT", report.id, null, {
				status: body.status,
				reason,
			});
			return HttpResponse.json(toItem(report));
		},
	),

	http.get(api("/admin/users"), ({ request }) =>
		HttpResponse.json(paged(request, mockAdminDb.users)),
	),

	http.patch(
		api("/admin/users/:userId/status"),
		async ({ params, request }) => {
			const body = (await request.json()) as Partial<UpdateUserStatusInput>;
			if (body.status !== "ACTIVE" && body.status !== "SUSPENDED")
				return error(400, "Invalid status");
			if (params.userId === mockAdminDb.admin.id && body.status === "SUSPENDED")
				return error(400, "You cannot suspend your own account.");
			const user = mockAdminDb.users.find(
				(entry) => entry.id === params.userId,
			);
			if (!user) return error(404, "User not found.");
			if (user.status === "ACTIVE" && body.status === "SUSPENDED")
				recordSuspension("USER", user.id, body.reason);
			if (user.status !== body.status)
				audit(
					"ACCOUNT_STATUS_CHANGED",
					"USER",
					user.id,
					[user.firstName, user.lastName].filter(Boolean).join(" ") ||
						user.email,
					{ from: user.status, to: body.status, reason: body.reason },
				);
			user.status = body.status;
			return HttpResponse.json(user);
		},
	),

	http.get(api("/admin/courses"), ({ request }) =>
		HttpResponse.json(paged(request, mockAdminDb.courses)),
	),

	http.patch(
		api("/admin/courses/:courseId/suspension"),
		async ({ params, request }) => {
			const body =
				(await request.json()) as Partial<UpdateCourseSuspensionInput>;
			if (typeof body.suspended !== "boolean")
				return error(400, "Invalid request body.");
			const course = mockAdminDb.courses.find(
				(entry) => entry.id === params.courseId,
			);
			if (!course) return error(404, "Course not found.");
			if (!course.isSuspended && body.suspended)
				recordSuspension("COURSE", course.id, body.reason);
			audit("COURSE_STATUS_CHANGED", "COURSE", course.id, course.title, {
				fromSuspended: course.isSuspended,
				toSuspended: body.suspended,
				reason: body.reason,
			});
			course.isSuspended = body.suspended;
			return HttpResponse.json(course);
		},
	),
];
