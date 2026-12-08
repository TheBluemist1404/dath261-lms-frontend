import type { BadgeTone } from "@/components/ui/badge";
import type { AuditAction, AuditEntityType, AuditEntry } from "./types";

export const auditActionLabels: Record<AuditAction, string> = {
	ACCOUNT_STATUS_CHANGED: "Account status changed",
	COURSE_STATUS_CHANGED: "Course status changed",
	COURSE_CREATED: "Course created",
	COURSE_UPDATED: "Course updated",
	GRADE_RELEASED: "Results released",
	REPORT_REVIEWED: "Report reviewed",
	SECURITY_EVENT: "Security event",
};

export const auditActionTones: Record<AuditAction, BadgeTone> = {
	ACCOUNT_STATUS_CHANGED: "error",
	COURSE_STATUS_CHANGED: "accent",
	COURSE_CREATED: "success",
	COURSE_UPDATED: "neutral",
	GRADE_RELEASED: "primary",
	REPORT_REVIEWED: "info",
	SECURITY_EVENT: "warning",
};

export const auditEntityLabels: Record<AuditEntityType, string> = {
	USER: "User",
	COURSE: "Course",
	COURSE_BLOCK: "Course block",
	ENROLLMENT: "Enrollment",
	QUIZ_ATTEMPT: "Quiz attempt",
	ASSIGNMENT_SUBMISSION: "Assignment submission",
	WORKSPACE: "Workspace",
	PAGE: "Page",
	REPORT: "Report",
};

/** "SUSPENDED_LOGIN_ATTEMPT" -> "Suspended login attempt". */
export function humanize(value: string): string {
	const words = value.replace(/[_-]+/g, " ").trim().toLocaleLowerCase();
	return words.charAt(0).toLocaleUpperCase() + words.slice(1);
}

/** "changedFields" -> "Changed fields". */
function humanizeKey(key: string): string {
	return humanize(key.replace(/([a-z])([A-Z])/g, "$1 $2"));
}

function text(value: unknown): string {
	if (value === null || value === undefined) return "—";
	if (Array.isArray(value)) return value.map(text).join(", ");
	if (typeof value === "object") return JSON.stringify(value);
	if (typeof value === "string" && /^[A-Z][A-Z_]+$/.test(value))
		return humanize(value);
	return String(value);
}

const str = (value: unknown) => (typeof value === "string" ? value : null);

export interface AuditSummary {
	/** One readable line about what changed. */
	change: string | null;
	/** The reason an admin gave, when one was recorded. */
	reason: string | null;
}

/** Turns an entry's metadata into one readable line, per known action shape. */
export function summarizeAudit(entry: AuditEntry): AuditSummary {
	const m = entry.metadata ?? {};
	const reason = str(m.reason)?.trim() || null;

	if ("fromSuspended" in m || "toSuspended" in m) {
		return {
			change: m.toSuspended ? "Course suspended" : "Course restored",
			reason,
		};
	}
	if (str(m.from) && str(m.to)) {
		return { change: `${text(m.from)} → ${text(m.to)}`, reason };
	}
	if (entry.action === "REPORT_REVIEWED" && str(m.status)) {
		return { change: `Marked ${text(m.status).toLocaleLowerCase()}`, reason };
	}
	if (entry.action === "SECURITY_EVENT" && str(m.event)) {
		return { change: text(m.event), reason };
	}
	if (Array.isArray(m.changedFields)) {
		return {
			change: m.changedFields.length
				? `Changed ${m.changedFields.map(String).join(", ")}`
				: "Saved with no changes",
			reason,
		};
	}
	if (Array.isArray(m.blockIds)) {
		return { change: `Reordered ${m.blockIds.length} blocks`, reason };
	}
	if (entry.entityType === "COURSE_BLOCK" && str(m.type)) {
		return {
			change: `Added ${text(m.type).toLocaleLowerCase()} block`,
			reason,
		};
	}
	if (entry.entityType === "COURSE_BLOCK" && Object.keys(m).length === 1) {
		return { change: "Block deleted", reason };
	}

	const rest = Object.entries(m).filter(
		([key, value]) =>
			key !== "reason" && key !== "courseId" && value !== undefined,
	);
	return {
		change: rest.length
			? rest
					.map(([key, value]) => `${humanizeKey(key)}: ${text(value)}`)
					.join(" · ")
			: null,
		reason,
	};
}

/** Name of the actor, falling back to their email. */
export function actorName(actor: AuditEntry["actor"]): string {
	return (
		[actor.firstName, actor.lastName].filter(Boolean).join(" ") || actor.email
	);
}

/** ICT (UTC+7) bounds of a yyyy-mm-dd date input, as the backend expects. */
export function startOfDayIct(date: string): string {
	return `${date}T00:00:00.000+07:00`;
}

export function endOfDayIct(date: string): string {
	return `${date}T23:59:59.999+07:00`;
}
