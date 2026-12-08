import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { useStudentProgress } from "../api/instructor-enrollment.queries";
import type { LecturerStudentProgress } from "../types/instructor-enrollment.types";

interface StudentProgressDetailProps {
	courseId: string;
	enrollmentId: string;
	onBack?: () => void;
}

function formatDate(value: string | null) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(value));
}

function studentName(
	firstName: string | null,
	lastName: string | null,
	email: string,
) {
	const name = [firstName, lastName].filter(Boolean).join(" ").trim();
	return name || email;
}

export function StudentProgressDetail({
	courseId,
	enrollmentId,
	onBack,
}: StudentProgressDetailProps) {
	const query = useStudentProgress(courseId, enrollmentId);

	if (query.isPending) {
		return (
			<section className="card p-8 text-center">
				<p className="text-sm text-muted">Loading student progress…</p>
			</section>
		);
	}

	if (query.isError) {
		return (
			<section className="card p-6" role="alert">
				<p className="text-sm text-error">
					Unable to load student progress: {query.error.message}
				</p>
				<button
					type="button"
					className="mt-3 min-h-10 rounded-lg border-2 border-ink px-3 text-sm font-semibold"
					onClick={() => void query.refetch()}
				>
					Retry
				</button>
				{onBack && (
					<button
						type="button"
						className="ml-2 min-h-10 rounded-lg border-2 border-ink px-3 text-sm font-semibold"
						onClick={onBack}
					>
						Back to students
					</button>
				)}
			</section>
		);
	}

	const data: LecturerStudentProgress = query.data;

	return (
		<main className="flex flex-col gap-6">
			<div>
				{onBack ? (
					<button
						type="button"
						onClick={onBack}
						className="text-sm font-semibold text-primary hover:underline"
					>
						← Back to students
					</button>
				) : (
					<Link
						to="/instructor/courses/$courseId/students"
						params={{ courseId }}
						className="text-sm font-semibold text-primary hover:underline"
					>
						← Back to students
					</Link>
				)}
				<p className="mt-4">
					<span className="eyebrow inline-flex rounded-full border-2 border-ink bg-mint px-2.5 py-0.5">
						Student progress
					</span>
				</p>
				<h1 className="mt-3 font-heading text-4xl font-bold leading-none text-ink sm:text-5xl">
					{studentName(
						data.student.firstName,
						data.student.lastName,
						data.student.email,
					)}
				</h1>
				<p className="mt-1 text-sm text-muted">{data.student.email}</p>
			</div>

			<section className="grid gap-4 sm:grid-cols-4">
				<MetricCard label="Status" value={data.enrollment.status} />
				<MetricCard
					label="Learning progress"
					value={`${data.progress.learningProgressPercentage}%`}
				/>
				<MetricCard
					label="Completed blocks"
					value={`${data.progress.completedItems}/${data.progress.totalItems}`}
				/>
				<MetricCard
					label="Quiz completion"
					value={`${data.progress.quizCompletionPercentage}%`}
				/>
			</section>

			<section className="card p-5 overflow-hidden">
				<h2 className="panel-bar -mx-5 -mt-5 mb-4 bg-yellow">
					Learning blocks
				</h2>
				<p className="mt-1 text-sm text-muted">
					Completion status for every tracked block in the course.
				</p>

				<div className="mt-4 divide-y divide-border">
					{data.items.length === 0 ? (
						<p className="py-5 text-sm text-muted">No tracked blocks.</p>
					) : (
						data.items.map((item: LecturerStudentProgress["items"][number]) => (
							<div
								key={item.courseBlockId}
								className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
							>
								<div>
									<p className="font-semibold">{item.title}</p>
									<p className="text-xs text-muted">
										{item.type} · Position {item.position}
									</p>
								</div>
								<div className="text-sm">
									<span
										className={
											item.completed
												? "font-semibold text-primary"
												: "text-muted"
										}
									>
										{item.completed ? "Completed" : "Not completed"}
									</span>
									{item.completedAt && (
										<span className="ml-2 text-xs text-muted">
											{formatDate(item.completedAt)}
										</span>
									)}
								</div>
							</div>
						))
					)}
				</div>
			</section>

			<section className="card p-5 overflow-hidden">
				<h2 className="panel-bar -mx-5 -mt-5 mb-4 bg-lilac">Quiz attempts</h2>
				<div className="mt-4 overflow-x-auto">
					{data.quizAttempts.length === 0 ? (
						<p className="py-2 text-sm text-muted">No quiz attempts.</p>
					) : (
						<table className="w-full min-w-[760px] border-collapse text-left text-sm">
							<thead className="border-b-[2.5px] border-ink bg-yellow text-left text-xs font-bold uppercase tracking-wide text-ink">
								<tr>
									<th className="px-3 py-2">Quiz</th>
									<th className="px-3 py-2">Attempt</th>
									<th className="px-3 py-2">Status</th>
									<th className="px-3 py-2">Score</th>
									<th className="px-3 py-2">Submitted</th>
									<th className="px-3 py-2">
										<span className="sr-only">Review</span>
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{data.quizAttempts.map(
									(
										attempt: LecturerStudentProgress["quizAttempts"][number],
									) => (
										<tr key={attempt.id}>
											<td className="px-3 py-3">{attempt.quizBlock.title}</td>
											<td className="px-3 py-3">{attempt.attemptNumber}</td>
											<td className="px-3 py-3">{attempt.status}</td>
											<td className="px-3 py-3">{attempt.score ?? "—"}</td>
											<td className="px-3 py-3">
												{formatDate(attempt.submittedAt)}
											</td>
											<td className="px-3 py-3 text-right">
												<div className="flex items-center justify-end gap-2">
													{attempt.feedback ? (
														<Badge tone="success">Feedback given</Badge>
													) : null}
													{attempt.status !== "IN_PROGRESS" && (
														<Link
															to="/instructor/courses/$courseId/quizzes/$blockId/attempts/$attemptId"
															params={{
																courseId,
																blockId: attempt.courseBlockId,
																attemptId: attempt.id,
															}}
															aria-label={`Review ${attempt.quizBlock.title} attempt ${attempt.attemptNumber}`}
															className="inline-flex min-h-8 items-center rounded-lg border-2 border-ink bg-surface px-3 text-xs font-bold shadow-[2px_2px_0_var(--color-ink)] hover:bg-yellow"
														>
															Review
														</Link>
													)}
												</div>
											</td>
										</tr>
									),
								)}
							</tbody>
						</table>
					)}
				</div>
			</section>

			<section className="card p-5 overflow-hidden">
				<h2 className="panel-bar -mx-5 -mt-5 mb-4 bg-mint">
					Assignment submissions
				</h2>
				<div className="mt-4 overflow-x-auto">
					{data.assignmentSubmissions.length === 0 ? (
						<p className="py-2 text-sm text-muted">
							No assignment submissions.
						</p>
					) : (
						<table className="w-full min-w-[700px] border-collapse text-left text-sm">
							<thead className="border-b-[2.5px] border-ink bg-yellow text-left text-xs font-bold uppercase tracking-wide text-ink">
								<tr>
									<th className="px-3 py-2">Assignment</th>
									<th className="px-3 py-2">Attempt</th>
									<th className="px-3 py-2">Status</th>
									<th className="px-3 py-2">Score</th>
									<th className="px-3 py-2">Submitted</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{data.assignmentSubmissions.map(
									(
										submission: LecturerStudentProgress["assignmentSubmissions"][number],
									) => (
										<tr key={submission.id}>
											<td className="px-3 py-3">
												{submission.assignmentBlock.title}
											</td>
											<td className="px-3 py-3">{submission.attemptNumber}</td>
											<td className="px-3 py-3">{submission.status}</td>
											<td className="px-3 py-3">{submission.score ?? "—"}</td>
											<td className="px-3 py-3">
												{formatDate(submission.submittedAt)}
											</td>
										</tr>
									),
								)}
							</tbody>
						</table>
					)}
				</div>
			</section>
		</main>
	);
}

function MetricCard({ label, value }: { label: string; value: string }) {
	return (
		<div className="card p-4">
			<p className="text-xs font-semibold uppercase tracking-wide text-muted">
				{label}
			</p>
			<p className="mt-2 font-heading text-2xl font-bold">{value}</p>
		</div>
	);
}
