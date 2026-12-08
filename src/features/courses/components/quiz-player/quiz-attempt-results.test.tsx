import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
	QuizAttemptResponse,
	StudentQuizQuestion,
} from "../../types/student-quiz.types";
import { QuizAttemptResults } from "./quiz-attempt-results";

const questions: StudentQuizQuestion[] = [
	{
		id: "q-1",
		type: "TRUE_FALSE",
		text: "HTTP is stateless?",
		points: 1,
		position: 1,
		options: null,
	},
];

function attempt(overrides: Partial<QuizAttemptResponse>): QuizAttemptResponse {
	return {
		id: "attempt-1",
		courseBlockId: "quiz-1",
		attemptNumber: 1,
		status: "SUBMITTED",
		score: 0,
		isLate: false,
		submittedAt: "2026-10-03T08:20:00.000Z",
		resultsReleased: false,
		feedback: null,
		feedbackAt: null,
		answers: null,
		...overrides,
	};
}

describe("QuizAttemptResults feedback", () => {
	it("shows lecturer feedback before results are released", () => {
		render(
			<QuizAttemptResults
				attempts={[
					attempt({
						feedback: "Re-read chapter 2.\nThen retry.",
						feedbackAt: "2026-10-05T08:00:00.000Z",
					}),
				]}
				questions={questions}
				maxAttempts={3}
				selectedAttemptId={null}
				justSubmittedAttemptId={null}
				onSelectAttempt={vi.fn()}
			/>,
		);

		const box = screen.getByRole("region", { name: "Lecturer feedback" });
		expect(box).toHaveTextContent("Re-read chapter 2.");
		expect(box).toHaveTextContent("Then retry.");
		expect(
			screen.getByText(/once the lecturer releases results/),
		).toBeInTheDocument();
	});

	it("shows feedback for the inspected attempt and tags it in the history", () => {
		render(
			<QuizAttemptResults
				attempts={[
					attempt({ id: "attempt-1", attemptNumber: 1, feedback: "First" }),
					attempt({ id: "attempt-2", attemptNumber: 2 }),
				]}
				questions={questions}
				maxAttempts={3}
				selectedAttemptId="attempt-2"
				justSubmittedAttemptId={null}
				onSelectAttempt={vi.fn()}
			/>,
		);

		expect(
			screen.queryByRole("region", { name: "Lecturer feedback" }),
		).not.toBeInTheDocument();
		const history = screen.getByRole("list");
		const items = within(history).getAllByRole("listitem");
		expect(items[1]).toHaveTextContent("Attempt #1");
		expect(items[1]).toHaveTextContent("Feedback");
		expect(items[0]).not.toHaveTextContent("Feedback");
	});
});
