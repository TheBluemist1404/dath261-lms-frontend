import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type {
	QuizAttemptResponse,
	StudentAttemptAnswerResult,
	StudentQuizQuestion,
} from "../../types/student-quiz.types";
import {
	formatCorrectAnswerText,
	formatStudentAnswerText,
	resolveAttemptReviewState,
} from "../../utils/student-quiz-domain";

export interface QuizAttemptResultsProps {
	attempts: readonly QuizAttemptResponse[];
	questions: readonly StudentQuizQuestion[];
	maxAttempts: number;
	selectedAttemptId: string | null;
	justSubmittedAttemptId: string | null;
	onSelectAttempt: (attemptId: string) => void;
}

function formatAttemptTimestamp(iso: string | null): string {
	if (!iso) return "Not submitted";
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) return iso;
	return parsed.toLocaleString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});
}

function formatAttemptScore(score: number | null): string {
	return score !== null ? `${score}%` : "Pending";
}

export function QuizAttemptResults({
	attempts,
	questions,
	maxAttempts,
	selectedAttemptId,
	justSubmittedAttemptId,
	onSelectAttempt,
}: QuizAttemptResultsProps) {
	const sortedAttempts = [...attempts].sort(
		(a, b) => b.attemptNumber - a.attemptNumber,
	);

	if (sortedAttempts.length === 0) {
		return null;
	}

	const selectedAttempt =
		sortedAttempts.find((attempt) => attempt.id === selectedAttemptId) ??
		sortedAttempts[0];
	const reviewState = resolveAttemptReviewState(selectedAttempt);
	const sortedQuestions = [...questions].sort(
		(a, b) => a.position - b.position,
	);

	function renderBreakdown() {
		switch (reviewState.kind) {
			case "withheld":
				return (
					<output className="flex items-start gap-3 rounded-xl border-2 border-ink bg-subtle p-4 text-sm text-muted">
						<Icon name="lock" className="mt-0.5 size-4 shrink-0 text-primary" />
						<p>
							Detailed per-question results and correct answers will be visible
							once the lecturer releases results.
						</p>
					</output>
				);

			case "released": {
				const answersByQuestionId = new Map<
					string,
					StudentAttemptAnswerResult
				>();
				for (const answerResult of reviewState.answers) {
					answersByQuestionId.set(answerResult.questionId, answerResult);
				}

				return (
					<div className="flex flex-col gap-3">
						<h4 className="font-heading text-sm font-semibold text-ink">
							Question Breakdown
						</h4>
						{sortedQuestions.map((question, index) => {
							const result = answersByQuestionId.get(question.id);
							if (!result) return null;

							return (
								<article key={question.id} className="card p-4">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="text-xs font-semibold uppercase tracking-wider text-muted">
											Question {index + 1}
										</span>
										<div className="flex items-center gap-2">
											<span
												className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
													result.isCorrect
														? "bg-success-subtle text-success"
														: "bg-error-subtle text-error"
												}`}
											>
												{result.isCorrect ? "Correct" : "Incorrect"}
											</span>
											<span className="text-xs font-semibold text-ink">
												{result.earnedPoints} / {result.points} pts
											</span>
										</div>
									</div>

									<p className="mt-2 font-medium text-ink">{question.text}</p>

									<dl className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-subtle p-3 text-xs sm:grid-cols-2">
										<div>
											<dt className="font-semibold text-muted">Your answer:</dt>
											<dd className="mt-0.5 text-ink">
												{formatStudentAnswerText(
													question,
													result.studentAnswer,
												)}
											</dd>
										</div>
										<div>
											<dt className="font-semibold text-muted">
												Correct answer:
											</dt>
											<dd className="mt-0.5 font-medium text-ink">
												{formatCorrectAnswerText(
													question,
													result.correctAnswer,
												)}
											</dd>
										</div>
									</dl>
								</article>
							);
						})}
					</div>
				);
			}

			default: {
				const _exhaustive: never = reviewState;
				return _exhaustive;
			}
		}
	}

	return (
		<section
			aria-label="Quiz attempt results"
			className="flex flex-col gap-5 card p-5 sm:p-6"
		>
			{justSubmittedAttemptId === selectedAttempt.id ? (
				<output className="flex items-center gap-2 rounded-xl border-2 border-ink bg-success-subtle px-4 py-3 text-sm font-medium text-success">
					<Icon name="checkCircle" className="size-4 shrink-0" />
					<span>Attempt #{selectedAttempt.attemptNumber} submitted.</span>
				</output>
			) : null}

			<div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
				<div className="flex flex-col gap-1">
					<div className="flex flex-wrap items-center gap-2">
						<h3 className="font-heading text-lg font-bold text-ink">
							Attempt #{selectedAttempt.attemptNumber} of {maxAttempts}
						</h3>
						{selectedAttempt.isLate ? (
							<span className="rounded-full border-2 border-ink bg-coral px-2.5 py-0.5 text-xs font-bold text-ink">
								Late
							</span>
						) : null}
					</div>
					<p className="text-xs text-muted">
						Submitted {formatAttemptTimestamp(selectedAttempt.submittedAt)}
					</p>
				</div>

				<div className="rounded-xl bg-primary-subtle px-4 py-2 text-right">
					<span className="block text-xs font-medium text-muted">Score</span>
					<span className="font-heading text-lg font-bold text-primary">
						Score: {formatAttemptScore(selectedAttempt.score)}
					</span>
				</div>
			</div>

			{selectedAttempt.feedback ? (
				<section
					aria-label="Lecturer feedback"
					className="overflow-hidden rounded-xl border-2 border-ink bg-surface shadow-[3px_3px_0_var(--color-ink)]"
				>
					<div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-4 py-2">
						<h4 className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
							<Icon name="workspace" className="size-4 shrink-0" />
							Lecturer feedback
						</h4>
						{selectedAttempt.feedbackAt ? (
							<span className="text-xs font-semibold text-ink">
								{formatAttemptTimestamp(selectedAttempt.feedbackAt)}
							</span>
						) : null}
					</div>
					<p className="whitespace-pre-wrap px-4 py-3 text-sm text-ink">
						{selectedAttempt.feedback}
					</p>
				</section>
			) : null}

			{renderBreakdown()}

			<div className="flex flex-col gap-3 border-t-2 border-ink pt-4">
				<h4 className="font-heading text-sm font-semibold text-ink">
					Attempt History
				</h4>
				<ul className="flex flex-col gap-2">
					{sortedAttempts.map((attempt) => {
						const isSelected = attempt.id === selectedAttempt.id;
						return (
							<li
								key={attempt.id}
								className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
									isSelected
										? "border-primary bg-primary-subtle"
										: "border-border bg-canvas"
								}`}
							>
								<div className="flex flex-wrap items-center gap-2.5">
									<span className="font-semibold text-ink">
										Attempt #{attempt.attemptNumber}
									</span>
									{attempt.isLate ? (
										<span className="rounded-full border-2 border-ink bg-coral px-2 py-0.5 text-xs font-bold text-ink">
											Late
										</span>
									) : null}
									<span className="text-xs text-muted">
										{formatAttemptTimestamp(attempt.submittedAt)}
									</span>
									{attempt.feedback ? (
										<span className="rounded-full border-2 border-ink bg-mint px-2 py-0.5 text-xs font-bold text-ink">
											Feedback
										</span>
									) : null}
								</div>

								<div className="flex items-center gap-3">
									<span className="font-semibold text-ink">
										{formatAttemptScore(attempt.score)}
									</span>
									{sortedAttempts.length > 1 ? (
										<Button
											variant={isSelected ? "secondary" : "outline"}
											size="sm"
											aria-pressed={isSelected}
											onClick={() => onSelectAttempt(attempt.id)}
										>
											{isSelected ? "Viewing" : "Inspect"}
										</Button>
									) : null}
								</div>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
