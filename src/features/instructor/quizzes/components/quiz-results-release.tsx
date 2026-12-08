import { useState } from "react";
import { Button } from "@/components/ui/button";

interface QuizResultsReleaseProps {
	releasedAt: string | null;
	releasing: boolean;
	error: string | null;
	onRelease: () => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
	dateStyle: "medium",
	timeStyle: "short",
});

/**
 * Lets the lecturer release graded results. Until then students only see their
 * score; afterwards they see each answer and the answer key, and are notified.
 * Release cannot be undone, so it asks once before calling the API.
 */
export function QuizResultsRelease({
	releasedAt,
	releasing,
	error,
	onRelease,
}: QuizResultsReleaseProps) {
	const [confirming, setConfirming] = useState(false);

	return (
		<section
			aria-labelledby="quiz-results-heading"
			className="card p-5 sm:p-6 overflow-hidden"
		>
			<h2
				id="quiz-results-heading"
				className="panel-bar -mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6 bg-yellow"
			>
				Results
			</h2>

			{releasedAt ? (
				<p className="mt-2 text-sm text-muted">
					Results released on {dateFormat.format(new Date(releasedAt))}.
					Students can see their answers and the answer key.
				</p>
			) : (
				<>
					<p className="mt-2 text-sm text-muted">
						Students see only their score until you release results. Releasing
						shows each answer with the answer key and notifies students who
						submitted.
					</p>

					{confirming ? (
						<div className="mt-4 flex flex-col gap-3 rounded-lg border-2 border-ink bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between">
							<p className="text-sm font-semibold">
								Release results now? This cannot be undone.
							</p>
							<div className="flex gap-2">
								<Button
									variant="outline"
									disabled={releasing}
									onClick={() => setConfirming(false)}
								>
									Cancel
								</Button>
								<Button disabled={releasing} onClick={onRelease}>
									{releasing ? "Releasing…" : "Confirm release"}
								</Button>
							</div>
						</div>
					) : (
						<Button className="mt-4" onClick={() => setConfirming(true)}>
							Release results
						</Button>
					)}
				</>
			)}

			{error && (
				<p role="alert" className="mt-3 text-sm text-error">
					{error}
				</p>
			)}
		</section>
	);
}
