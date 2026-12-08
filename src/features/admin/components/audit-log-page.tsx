import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/http/errors";
import { auditLogQuery } from "../api/moderation.queries";
import {
	actorName,
	auditActionLabels,
	auditActionTones,
	auditEntityLabels,
	endOfDayIct,
	startOfDayIct,
	summarizeAudit,
} from "../audit-format";
import { formatLongDateTime } from "../format";
import type { AuditAction, AuditEntityType, AuditLogFilters } from "../types";
import {
	AdminPage,
	cardClass,
	EmptyState,
	ErrorState,
	LoadingState,
} from "./admin-page";

const PAGE_SIZE = 20;

const roleLabels = {
	STUDENT: "Student",
	LECTURER: "Lecturer",
	ADMIN: "Administrator",
} as const;

/** Entity types that audit entries are written for today. */
const entityOptions: AuditEntityType[] = [
	"USER",
	"COURSE",
	"COURSE_BLOCK",
	"REPORT",
];

/** Waits until typing pauses before the search hits the API. */
function useDebounced<T>(value: T, delay = 300): T {
	const [debounced, setDebounced] = useState(value);
	useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);
	return debounced;
}

const labelClass = "mb-1 block text-xs font-bold uppercase tracking-wide";

/** Admin audit log: who changed what, newest first (BE PR #55). */
export function AuditLogPage() {
	const [actor, setActor] = useState("");
	const [action, setAction] = useState<AuditAction | "">("");
	const [entityType, setEntityType] = useState<AuditEntityType | "">("");
	const [fromDate, setFromDate] = useState("");
	const [toDate, setToDate] = useState("");
	const [page, setPage] = useState(1);
	const debouncedActor = useDebounced(actor.trim());

	const rangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);
	const filters: AuditLogFilters = {
		actor: debouncedActor || undefined,
		action: action || undefined,
		entityType: entityType || undefined,
		from: fromDate ? startOfDayIct(fromDate) : undefined,
		to: toDate ? endOfDayIct(toDate) : undefined,
		page,
		pageSize: PAGE_SIZE,
	};
	const logQuery = useQuery({
		...auditLogQuery(filters),
		enabled: !rangeInvalid,
	});

	// Any filter change starts again from the first page.
	// biome-ignore lint/correctness/useExhaustiveDependencies: reset on filter change only
	useEffect(() => {
		setPage(1);
	}, [debouncedActor, action, entityType, fromDate, toDate]);

	const filtered = Boolean(actor || action || entityType || fromDate || toDate);
	const clear = () => {
		setActor("");
		setAction("");
		setEntityType("");
		setFromDate("");
		setToDate("");
	};

	const data = logQuery.data;
	const entries = data?.items ?? [];
	const total = data?.total ?? 0;
	const size = data?.pageSize ?? PAGE_SIZE;
	const first = total === 0 ? 0 : ((data?.page ?? 1) - 1) * size + 1;
	const last = Math.min(total, first + entries.length - 1);
	const pageCount = Math.max(1, Math.ceil(total / size));

	return (
		<AdminPage
			title="Audit log"
			description="Every recorded change to accounts, courses and reports, with who made it and when. Times are in ICT."
		>
			<section
				aria-label="Audit log filters"
				className={`${cardClass} grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_auto] lg:items-end`}
			>
				<label className="block">
					<span className={labelClass}>Actor</span>
					<input
						type="search"
						value={actor}
						onChange={(event) => setActor(event.target.value)}
						placeholder="Name or email"
						aria-label="Search actor"
						className="field"
					/>
				</label>
				<label className="block">
					<span className={labelClass}>Action</span>
					<select
						value={action}
						onChange={(event) => setAction(event.target.value as AuditAction)}
						aria-label="Action"
						className="field"
					>
						<option value="">All actions</option>
						{(Object.keys(auditActionLabels) as AuditAction[]).map((key) => (
							<option key={key} value={key}>
								{auditActionLabels[key]}
							</option>
						))}
					</select>
				</label>
				<label className="block">
					<span className={labelClass}>Target</span>
					<select
						value={entityType}
						onChange={(event) =>
							setEntityType(event.target.value as AuditEntityType)
						}
						aria-label="Target type"
						className="field"
					>
						<option value="">All targets</option>
						{entityOptions.map((key) => (
							<option key={key} value={key}>
								{auditEntityLabels[key]}
							</option>
						))}
					</select>
				</label>
				<label className="block">
					<span className={labelClass}>From</span>
					<input
						type="date"
						value={fromDate}
						max={toDate || undefined}
						onChange={(event) => setFromDate(event.target.value)}
						aria-label="From date"
						className="field"
					/>
				</label>
				<label className="block">
					<span className={labelClass}>To</span>
					<input
						type="date"
						value={toDate}
						min={fromDate || undefined}
						onChange={(event) => setToDate(event.target.value)}
						aria-label="To date"
						className="field"
					/>
				</label>
				<button
					type="button"
					onClick={clear}
					disabled={!filtered}
					className={buttonVariants({ variant: "secondary" })}
				>
					Clear
				</button>
			</section>

			{rangeInvalid ? (
				<div className={`${cardClass} p-4`} role="alert">
					<p className="text-sm font-semibold">
						The start date must be on or before the end date.
					</p>
				</div>
			) : logQuery.isPending ? (
				<LoadingState label="Loading audit log…" />
			) : logQuery.isError ? (
				<ErrorState
					message={getApiErrorMessage(
						logQuery.error,
						"Unable to load the audit log.",
					)}
					onRetry={() => void logQuery.refetch()}
				/>
			) : entries.length === 0 ? (
				<EmptyState
					title={
						filtered ? "No entries match these filters." : "No entries yet."
					}
					body={
						filtered
							? "Try a wider date range or clear the filters."
							: "Account, course and report changes will appear here."
					}
				/>
			) : (
				<div className="flex flex-col gap-3">
					<div
						className={`${cardClass} overflow-x-auto`}
						aria-busy={logQuery.isPlaceholderData}
					>
						<table className="w-full min-w-[960px] border-collapse text-left text-sm">
							<caption className="sr-only">Audit log entries</caption>
							<thead className="border-b-[2.5px] border-ink bg-yellow text-left text-xs font-bold uppercase tracking-wide text-ink">
								<tr>
									<th scope="col" className="px-4 py-3">
										When
									</th>
									<th scope="col" className="px-4 py-3">
										Actor
									</th>
									<th scope="col" className="px-4 py-3">
										Action
									</th>
									<th scope="col" className="px-4 py-3">
										Target
									</th>
									<th scope="col" className="px-4 py-3">
										Details
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border align-top">
								{entries.map((entry) => {
									const summary = summarizeAudit(entry);
									const name = actorName(entry.actor);
									return (
										<tr key={entry.id} className="hover:bg-yellow/30">
											<td className="whitespace-nowrap px-4 py-3 text-xs text-muted tabular-nums">
												<time dateTime={entry.createdAt}>
													{formatLongDateTime(entry.createdAt)}
												</time>
											</td>
											<td className="px-4 py-3">
												<div className="flex items-center gap-2.5">
													<Avatar name={name} size="sm" />
													<span className="min-w-0">
														<span className="block font-semibold text-ink">
															{name}
														</span>
														<span
															className="block max-w-[15rem] truncate text-xs text-muted"
															title={entry.actor.email}
														>
															{roleLabels[entry.actor.role]} ·{" "}
															{entry.actor.email}
														</span>
													</span>
												</div>
											</td>
											<td className="px-4 py-3">
												<Badge
													tone={auditActionTones[entry.action]}
													className="whitespace-nowrap"
												>
													{auditActionLabels[entry.action]}
												</Badge>
											</td>
											<td className="px-4 py-3">
												<span className="block font-semibold text-ink">
													{entry.entityLabel ?? (
														<span className="font-mono text-xs">
															{entry.entityId}
														</span>
													)}
												</span>
												<span className="block text-xs text-muted">
													{auditEntityLabels[entry.entityType]}
												</span>
											</td>
											<td className="px-4 py-3">
												{summary.change && (
													<span className="block text-ink">
														{summary.change}
													</span>
												)}
												{summary.reason && (
													<span className="block text-xs text-muted">
														Reason: {summary.reason}
													</span>
												)}
												{!summary.change && !summary.reason && (
													<span className="text-muted">—</span>
												)}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>

					<nav
						aria-label="Audit log pages"
						className="flex flex-wrap items-center justify-between gap-3"
					>
						<p className="text-sm text-muted" aria-live="polite">
							Showing {first}–{last} of {total}
						</p>
						<div className="flex items-center gap-2">
							<button
								type="button"
								onClick={() => setPage((current) => Math.max(1, current - 1))}
								disabled={page <= 1 || logQuery.isPlaceholderData}
								className={buttonVariants({ variant: "secondary", size: "sm" })}
							>
								Previous
							</button>
							<span className="text-sm font-semibold tabular-nums">
								Page {page} of {pageCount}
							</span>
							<button
								type="button"
								onClick={() => setPage((current) => current + 1)}
								disabled={page >= pageCount || logQuery.isPlaceholderData}
								className={buttonVariants({ variant: "secondary", size: "sm" })}
							>
								Next
							</button>
						</div>
					</nav>
				</div>
			)}
		</AdminPage>
	);
}
