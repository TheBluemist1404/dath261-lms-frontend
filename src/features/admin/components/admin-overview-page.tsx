import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
	openReportCountQuery,
	platformStatsQuery,
} from "../api/moderation.queries";
import type { PlatformStats } from "../types";
import { AdminPage, cardClass, EmptyState } from "./admin-page";

// Figma AD-01 Operational overview (Populated, No data, Loading, Failure).
// Data: GET /admin/stats (BE PR #51) and the open report count from
// GET /admin/reports?status=PENDING. The Figma "Released result summary" also
// shows a released result count and a score distribution; GET /admin/stats
// has neither, so only the average score is shown.

const count = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", {
	style: "percent",
	maximumFractionDigits: 0,
});
const score = new Intl.NumberFormat("en-US", {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
});

/** Figma "No data": no courses and no enrollments to aggregate yet. */
function hasNoActivity(stats: PlatformStats) {
	return stats.courses.total === 0 && stats.enrollments.total === 0;
}

type AdminSection = "/admin/users" | "/admin/courses" | "/admin/reports";

function StatTile({
	value,
	detail,
	tone,
	to,
}: {
	value: string;
	detail: string;
	tone: string;
	/** When set, the whole tile opens this admin page. */
	to?: AdminSection;
}) {
	return (
		<li
			className={`${cardClass} ${tone} ${to ? "card-interactive relative" : ""} flex flex-col gap-1 p-5`}
		>
			<p className="font-heading text-4xl font-bold leading-none text-ink">
				{value}
			</p>
			<p className="text-xs font-semibold text-ink">
				{to ? (
					<Link to={to} className="stretched-link">
						{detail}
					</Link>
				) : (
					detail
				)}
			</p>
		</li>
	);
}

function ProgressRow({ label, value }: { label: string; value: number }) {
	const text = percent.format(value);
	return (
		<div className="flex flex-col gap-1">
			<div className="flex justify-between text-xs text-muted">
				<span>{label}</span>
				<span className="font-bold text-ink">{text}</span>
			</div>
			<div
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={Math.round(value * 100)}
				className="meter h-3"
			>
				<div className="meter-fill bg-yellow" style={{ width: text }} />
			</div>
		</div>
	);
}

function OverviewCard({
	title,
	tone,
	to,
	children,
}: {
	title: string;
	tone: string;
	/** When set, the whole card opens this admin page. */
	to?: AdminSection;
	children: ReactNode;
}) {
	return (
		<section
			className={`${cardClass} ${to ? "card-interactive relative" : ""} flex flex-col overflow-hidden`}
		>
			<h2 className={`panel-bar ${tone}`}>
				{to ? (
					<Link to={to} className="stretched-link">
						{title}
					</Link>
				) : (
					title
				)}
			</h2>
			<div className="flex flex-col gap-3 p-5">{children}</div>
		</section>
	);
}

function Populated({
	stats,
	openReports,
}: {
	stats: PlatformStats;
	openReports: number;
}) {
	const { users, courses, enrollments } = stats;
	return (
		<>
			<ul
				aria-label="Platform statistics"
				className="grid gap-4 min-[900px]:grid-cols-3"
			>
				<StatTile
					value={count.format(users.total)}
					tone="bg-yellow"
					to="/admin/users"
					detail={`Registered users · ${count.format(users.students)} Students / ${count.format(users.lecturers)} Lecturers`}
				/>
				<StatTile
					value={count.format(courses.published)}
					tone="bg-sky"
					to="/admin/courses"
					detail={`Published courses · ${count.format(courses.draft)} Draft / ${count.format(courses.suspended)} Suspended`}
				/>
				<StatTile
					value={count.format(enrollments.active)}
					tone="bg-mint"
					detail="Active enrollments across available courses"
				/>
			</ul>

			<div className="grid items-start gap-4 min-[900px]:grid-cols-2">
				<OverviewCard title="Course completion" tone="bg-lilac">
					<p className="font-heading text-3xl font-bold text-ink">
						{percent.format(stats.completionRate)}
					</p>
					<p className="text-xs text-muted">
						Lecturer-confirmed completion among retained enrollment records.
					</p>
					<ProgressRow
						label="Confirmed Completed"
						value={stats.completionRate}
					/>
				</OverviewCard>
				<OverviewCard title="Released result summary" tone="bg-mint">
					<p className="font-heading text-3xl font-bold text-ink">
						{stats.averageQuizScore === null
							? "—"
							: `${score.format(stats.averageQuizScore * 10)} / 10`}
					</p>
					<p className="text-xs text-muted">Aggregate normalized score</p>
				</OverviewCard>
			</div>

			<OverviewCard
				title="Moderation queue"
				tone="bg-coral"
				to="/admin/reports"
			>
				<p className="text-xs text-muted">
					{count.format(openReports)} open{" "}
					{openReports === 1 ? "report requires" : "reports require"} review.
					Report context is limited to the target and the permitted moderation
					action.
				</p>
			</OverviewCard>
			<nav aria-label="Admin shortcuts" className="flex flex-wrap gap-3">
				<Link
					to="/admin/reports"
					className={buttonVariants({ className: "min-w-[160px]" })}
				>
					Review reports
				</Link>
				<Link
					to="/admin/users"
					className={buttonVariants({
						variant: "secondary",
						className: "min-w-[160px]",
					})}
				>
					Manage users
				</Link>
				<Link
					to="/admin/courses"
					className={buttonVariants({
						variant: "secondary",
						className: "min-w-[160px]",
					})}
				>
					Manage courses
				</Link>
			</nav>
		</>
	);
}

/** Figma "Loading": two placeholder cards. */
function LoadingCards() {
	return (
		<output aria-label="Loading overview" className="flex flex-col gap-4">
			{[0, 1].map((key) => (
				<div
					key={key}
					aria-hidden="true"
					className={`${cardClass} flex flex-col gap-2 p-4`}
				>
					<span className="h-2 w-36 rounded bg-subtle" />
					<span className="h-2 w-28 rounded bg-subtle" />
					<span className="h-2 w-20 rounded bg-subtle" />
				</div>
			))}
		</output>
	);
}

/** Figma "Failure". */
function Failure({ onRetry }: { onRetry: () => void }) {
	return (
		<div role="alert" className="flex flex-col items-start gap-4">
			<div className="w-full">
				<EmptyState
					title="We could not load this view."
					body="Your existing data is safe. Check your connection and try again."
				/>
			</div>
			<button
				type="button"
				onClick={onRetry}
				className={buttonVariants({ className: "min-w-[160px]" })}
			>
				Retry
			</button>
		</div>
	);
}

/** Figma AD-01: replaces the week 41 AdminOverviewPlaceholder on /admin. */
export function AdminOverviewPage() {
	const statsQuery = useQuery(platformStatsQuery());
	const reportsQuery = useQuery(openReportCountQuery());

	let content: ReactNode;
	if (statsQuery.isError || reportsQuery.isError) {
		content = (
			<Failure
				onRetry={() => {
					if (statsQuery.isError) void statsQuery.refetch();
					if (reportsQuery.isError) void reportsQuery.refetch();
				}}
			/>
		);
	} else if (statsQuery.isPending || reportsQuery.isPending) {
		content = <LoadingCards />;
	} else if (hasNoActivity(statsQuery.data)) {
		content = (
			<EmptyState
				title="No platform activity yet."
				body="Aggregate metrics will appear as users enroll and courses publish."
			/>
		);
	} else {
		content = (
			<Populated stats={statsQuery.data} openReports={reportsQuery.data} />
		);
	}

	return (
		<AdminPage
			title="Operational overview"
			description="Aggregate activity across Nodus. Private learning records remain scoped to their owners and lecturers."
		>
			{content}
		</AdminPage>
	);
}
