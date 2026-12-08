import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import {
	formatCorrectAnswerText,
	formatStudentAnswerText,
} from "@/features/courses/utils/student-quiz-domain";
import { getApiErrorMessage } from "@/lib/http/errors";
import {
	quizAttemptQueryOptions,
	quizQueryOptions,
	useSaveAttemptFeedback,
} from "../api/quiz.queries";
import {
	ATTEMPT_FEEDBACK_MAX_LENGTH,
	type LecturerAttemptAnswerResult,
	type LecturerAttemptDetail,
	type QuizQuestionResponse,
} from "../types/quiz.types";

interface AttemptReviewPageProps {
	courseId: string;
	blockId: string;
	attemptId: string;
}

function formatDate(value: string | null) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(value));
}

function studentName(student: LecturerAttemptDetail["student"]) {
	const name = [student.firstName, student.lastName]
		.filter(Boolean)
		.join(" ")
		.trim();
	return name || student.email;
}

export function AttemptReviewPage({
	courseId,
	blockId,
	attemptId,
}: AttemptReviewPageProps) {
	const attemptQuery = useQuery(
		quizAttemptQueryOptions(courseId, blockId, attemptId),
	);
	const quizQuery = useQuery(quizQueryOptions(courseId, blockId));

	if (attemptQuery.isPending || quizQuery.isPending) {
		return (
			<section className="card p-8 text-center">
				<p className="text-sm text-muted">Loading attempt…</p>
			</section>
		);
	}

	if (attemptQuery.isError || quizQuery.isError) {
		const error = attemptQuery.error ?? quizQuery.error;
		return (
			<section className="card p-6" role="alert">
				<p className="text-sm text-error">
					{getApiErrorMessage(error, "Unable to load this attempt.")}
				</p>
				<div className="mt-3 flex flex-wrap gap-2">
					<Button
						variant="secondary"
						onClick={() => {
							void attemptQuery.refetch();
							void quizQuery.refetch();
						}}
					>
						Retry
					</Button>
					<Link
						to="/instructor/courses/$courseId/students"
						params={{ courseId }}
						className="inline-flex min-h-10 items-center text-sm font-semibold text-primary hover:underline"
					>
						Back to students
					</Link>
				</div>
			</section>
		);
	}

	const attempt = attemptQuery.data;
	const quiz = quizQuery.data;
	const questions = [...quiz.questions].sort((a, b) => a.position - b.position);
	const resultByQuestion = new Map<string, LecturerAttemptAnswerResult>(
		attempt.answers.map((answer) => [answer.questionId, answer]),
	);

	return (
		<main className="flex flex-col gap-6 text-ink">
			<div>
				<Link
					to="/instructor/courses/$courseId/students"
					params={{ courseId }}
					search={{ student: attempt.enrollmentId }}
					className="text-sm font-semibold text-primary hover:underline"
				>
					← Back to {studentName(attempt.student)}
				</Link>
				<p className="mt-4">
					<span className="eyebrow inline-flex rounded-full border-2 border-ink bg-lilac px-2.5 py-0.5">
						Quiz attempt review
					</span>
				</p>
				<h1 className="mt-3 font-heading text-4xl font-bold leading-none sm:text-5xl">
					{quiz.title}
				</h1>
				<p className="mt-2 text-sm text-muted">
					{studentName(attempt.student)} · {attempt.student.email}
				</p>
			</div>

			<section className="grid gap-4 sm:grid-cols-4">
				<MetricCard
					label="Score"
					value={attempt.score !== null ? `${attempt.score}%` : "Pending"}
				/>
				<MetricCard
					label="Attempt"
					value={`#${attempt.attemptNumber} of ${quiz.maxAttempts}`}
				/>
				<MetricCard
					label="Submitted"
					value={formatDate(attempt.submittedAt)}
					small
				/>
				<MetricCard
					label="Results"
					value={quiz.resultsReleasedAt ? "Released" : "Not released"}
					small
				/>
			</section>

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
				<Panel
					title={`Answers (${attempt.answers.filter((a) => a.isCorrect).length}/${questions.length} correct)`}
					tone="lilac"
					action={attempt.isLate ? <Badge tone="error">Late</Badge> : undefined}
					bodyClassName="flex flex-col gap-3"
				>
					{questions.length === 0 ? (
						<p className="text-sm text-muted">This quiz has no questions.</p>
					) : (
						questions.map((question, index) => (
							<AnswerCard
								key={question.id}
								index={index}
								question={question}
								result={resultByQuestion.get(question.id)}
							/>
						))
					)}
				</Panel>

				<FeedbackPanel
					key={attempt.id}
					courseId={courseId}
					blockId={blockId}
					attempt={attempt}
				/>
			</div>
		</main>
	);
}

function AnswerCard({
	index,
	question,
	result,
}: {
	index: number;
	question: QuizQuestionResponse;
	result: LecturerAttemptAnswerResult | undefined;
}) {
	return (
		<article className="card p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="text-xs font-semibold uppercase tracking-wider text-muted">
					Question {index + 1}
				</span>
				{result ? (
					<div className="flex items-center gap-2">
						<Badge tone={result.isCorrect ? "success" : "error"}>
							{result.isCorrect ? "Correct" : "Incorrect"}
						</Badge>
						<span className="text-xs font-semibold">
							{result.earnedPoints} / {result.points} pts
						</span>
					</div>
				) : (
					<Badge>Not graded</Badge>
				)}
			</div>
			<p className="mt-2 font-medium">{question.text}</p>
			<dl className="mt-3 grid grid-cols-1 gap-2 rounded-lg border-2 border-ink bg-subtle p-3 text-xs sm:grid-cols-2">
				<div>
					<dt className="font-semibold text-muted">Student answer</dt>
					<dd className="mt-0.5">
						{formatStudentAnswerText(question, result?.studentAnswer)}
					</dd>
				</div>
				<div>
					<dt className="font-semibold text-muted">Correct answer</dt>
					<dd className="mt-0.5 font-medium">
						{formatCorrectAnswerText(question, result?.correctAnswer)}
					</dd>
				</div>
			</dl>
		</article>
	);
}

function FeedbackPanel({
	courseId,
	blockId,
	attempt,
}: {
	courseId: string;
	blockId: string;
	attempt: LecturerAttemptDetail;
}) {
	const fieldId = useId();
	const hintId = useId();
	const saved = attempt.feedback ?? "";
	const [draft, setDraft] = useState(saved);
	const mutation = useSaveAttemptFeedback(courseId, blockId, attempt.id);

	// Keep the box in step when the saved value changes (e.g. after a save).
	useEffect(() => {
		setDraft(saved);
	}, [saved]);

	const trimmed = draft.trim();
	const dirty = trimmed !== saved;
	const tooLong = trimmed.length > ATTEMPT_FEEDBACK_MAX_LENGTH;

	return (
		<Panel title="Feedback" tone="mint" as="aside">
			<form
				className="flex flex-col gap-3"
				onSubmit={(event) => {
					event.preventDefault();
					if (!dirty || tooLong) return;
					mutation.mutate(trimmed);
				}}
			>
				<label htmlFor={fieldId} className="text-sm font-semibold">
					Feedback for {studentName(attempt.student)}
				</label>
				<textarea
					id={fieldId}
					aria-describedby={hintId}
					rows={8}
					className="field resize-y"
					value={draft}
					onChange={(event) => {
						setDraft(event.target.value);
						if (mutation.isSuccess) mutation.reset();
					}}
					disabled={mutation.isPending}
					placeholder="What went well, and what to review next…"
				/>
				<p
					id={hintId}
					className={`text-xs ${tooLong ? "font-semibold text-error" : "text-muted"}`}
				>
					{trimmed.length} / {ATTEMPT_FEEDBACK_MAX_LENGTH} · The student sees
					this in their attempt history right away, even before results are
					released.
				</p>
				{mutation.isError && (
					<p role="alert" className="text-sm text-error">
						{getApiErrorMessage(mutation.error, "Unable to save feedback.")}
					</p>
				)}
				{mutation.isSuccess && !dirty && (
					<output className="text-sm font-semibold text-success">
						{saved ? "Feedback saved." : "Feedback cleared."}
					</output>
				)}
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="submit"
						disabled={!dirty || tooLong || mutation.isPending}
					>
						{mutation.isPending
							? "Saving…"
							: saved && !trimmed
								? "Clear feedback"
								: "Save feedback"}
					</Button>
					{dirty && !mutation.isPending && (
						<Button
							type="button"
							variant="ghost"
							onClick={() => setDraft(saved)}
						>
							Discard changes
						</Button>
					)}
				</div>
				{attempt.feedbackAt && (
					<p className="text-xs text-muted">
						Last updated {formatDate(attempt.feedbackAt)}
					</p>
				)}
			</form>
		</Panel>
	);
}

function MetricCard({
	label,
	value,
	small = false,
}: {
	label: string;
	value: string;
	small?: boolean;
}) {
	return (
		<div className="card p-4">
			<p className="text-xs font-semibold uppercase tracking-wide text-muted">
				{label}
			</p>
			<p
				className={`mt-2 font-heading font-bold ${small ? "text-base" : "text-2xl"}`}
			>
				{value}
			</p>
		</div>
	);
}
