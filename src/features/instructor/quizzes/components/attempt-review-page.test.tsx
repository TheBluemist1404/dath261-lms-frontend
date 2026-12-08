import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTestQueryClient } from "@/test/render";
import {
	getQuiz,
	getQuizAttempt,
	updateQuizAttemptFeedback,
} from "../api/quiz.api";
import type { LecturerAttemptDetail, QuizResponse } from "../types/quiz.types";
import { AttemptReviewPage } from "./attempt-review-page";

vi.mock("../api/quiz.api", () => ({
	getQuiz: vi.fn(),
	getQuizAttempt: vi.fn(),
	updateQuizAttemptFeedback: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		search,
	}: {
		children: ReactNode;
		search?: { student?: string };
	}) => <a href={`/students?student=${search?.student ?? ""}`}>{children}</a>,
}));

const quiz: QuizResponse = {
	id: "quiz-1",
	courseId: "course-1",
	title: "Week 3 check",
	maxAttempts: 3,
	scoringMode: "HIGHEST",
	availableFrom: null,
	deadline: null,
	allowLate: false,
	resultsReleasedAt: null,
	createdAt: "2026-10-01T00:00:00.000Z",
	updatedAt: "2026-10-01T00:00:00.000Z",
	questions: [
		{
			id: "q-2",
			type: "TRUE_FALSE",
			text: "HTTP is stateless?",
			points: 1,
			position: 2,
			options: null,
			correctBoolean: true,
			acceptedAnswers: null,
		},
		{
			id: "q-1",
			type: "SINGLE_CHOICE",
			text: "Which call creates a process?",
			points: 2,
			position: 1,
			options: [
				{ id: "o-1", text: "fork()", isCorrect: true, position: 1 },
				{ id: "o-2", text: "exec()", isCorrect: false, position: 2 },
			],
			correctBoolean: null,
			acceptedAnswers: null,
		},
	],
};

function makeAttempt(
	overrides: Partial<LecturerAttemptDetail> = {},
): LecturerAttemptDetail {
	return {
		id: "attempt-1",
		courseBlockId: "quiz-1",
		enrollmentId: "enrollment-1",
		attemptNumber: 1,
		status: "SUBMITTED",
		score: 66.67,
		isLate: true,
		startedAt: "2026-10-03T08:00:00.000Z",
		submittedAt: "2026-10-03T08:20:00.000Z",
		gradedAt: null,
		feedback: null,
		feedbackAt: null,
		student: {
			userId: "student-1",
			email: "an@example.com",
			firstName: "Nguyen",
			lastName: "An",
		},
		answers: [
			{
				questionId: "q-1",
				points: 2,
				earnedPoints: 2,
				isCorrect: true,
				correctAnswer: ["o-1"],
				studentAnswer: { questionId: "q-1", selectedOptionIds: ["o-1"] },
			},
			{
				questionId: "q-2",
				points: 1,
				earnedPoints: 0,
				isCorrect: false,
				correctAnswer: true,
				studentAnswer: { questionId: "q-2", booleanAnswer: false },
			},
		],
		...overrides,
	};
}

function renderPage() {
	return render(
		<QueryClientProvider client={createTestQueryClient()}>
			<AttemptReviewPage
				courseId="course-1"
				blockId="quiz-1"
				attemptId="attempt-1"
			/>
		</QueryClientProvider>,
	);
}

describe("AttemptReviewPage", () => {
	beforeEach(() => {
		vi.mocked(getQuiz).mockReset().mockResolvedValue(quiz);
		vi.mocked(getQuizAttempt).mockReset().mockResolvedValue(makeAttempt());
		vi.mocked(updateQuizAttemptFeedback).mockReset();
	});

	it("shows the student, score and each answer against the key", async () => {
		renderPage();

		expect(
			await screen.findByRole("heading", { name: "Week 3 check" }),
		).toBeInTheDocument();
		expect(screen.getByText(/Nguyen An · an@example.com/)).toBeInTheDocument();
		expect(screen.getByText("66.67%")).toBeInTheDocument();
		expect(screen.getByText("#1 of 3")).toBeInTheDocument();
		expect(screen.getByText("Late")).toBeInTheDocument();
		expect(screen.getByText("Answers (1/2 correct)")).toBeInTheDocument();

		const questions = screen.getAllByRole("article");
		expect(questions[0]).toHaveTextContent("Which call creates a process?");
		expect(questions[0]).toHaveTextContent("Correct");
		expect(questions[0]).toHaveTextContent("fork()");
		expect(questions[1]).toHaveTextContent("HTTP is stateless?");
		expect(questions[1]).toHaveTextContent("Incorrect");
		expect(questions[1]).toHaveTextContent("Student answerFalse");
		expect(questions[1]).toHaveTextContent("Correct answerTrue");

		expect(
			screen.getByRole("link", { name: "← Back to Nguyen An" }),
		).toHaveAttribute("href", "/students?student=enrollment-1");
	});

	it("saves trimmed feedback and shows it as saved", async () => {
		const user = userEvent.setup();
		vi.mocked(updateQuizAttemptFeedback).mockResolvedValue(
			makeAttempt({
				feedback: "Review question 2.",
				feedbackAt: "2026-10-05T08:00:00.000Z",
			}),
		);
		renderPage();

		const save = await screen.findByRole("button", { name: "Save feedback" });
		expect(save).toBeDisabled();

		await user.type(
			screen.getByLabelText("Feedback for Nguyen An"),
			"  Review question 2.  ",
		);
		await user.click(save);

		expect(updateQuizAttemptFeedback).toHaveBeenCalledWith(
			"course-1",
			"quiz-1",
			"attempt-1",
			"Review question 2.",
		);
		expect(await screen.findByText("Feedback saved.")).toBeInTheDocument();
		expect(screen.getByLabelText("Feedback for Nguyen An")).toHaveValue(
			"Review question 2.",
		);
		expect(screen.getByText(/Last updated/)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Save feedback" }),
		).toBeDisabled();
	});

	it("clears existing feedback with an empty box", async () => {
		const user = userEvent.setup();
		vi.mocked(getQuizAttempt).mockResolvedValue(
			makeAttempt({
				feedback: "Old note",
				feedbackAt: "2026-10-05T08:00:00.000Z",
			}),
		);
		vi.mocked(updateQuizAttemptFeedback).mockResolvedValue(makeAttempt());
		renderPage();

		const box = await screen.findByLabelText("Feedback for Nguyen An");
		expect(box).toHaveValue("Old note");
		await user.clear(box);
		await user.click(screen.getByRole("button", { name: "Clear feedback" }));

		expect(updateQuizAttemptFeedback).toHaveBeenCalledWith(
			"course-1",
			"quiz-1",
			"attempt-1",
			"",
		);
		expect(await screen.findByText("Feedback cleared.")).toBeInTheDocument();
	});

	it("blocks feedback over the length limit", async () => {
		renderPage();
		const box = await screen.findByLabelText("Feedback for Nguyen An");
		// Paste-sized input: typing 2001 chars one by one is slow.
		await userEvent.setup().click(box);
		await userEvent.setup().paste("x".repeat(2001));

		expect(screen.getByText(/2001 \/ 2000/)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Save feedback" }),
		).toBeDisabled();
	});

	it("shows the API error when saving fails", async () => {
		const user = userEvent.setup();
		vi.mocked(updateQuizAttemptFeedback).mockRejectedValue(
			new Error("Network down"),
		);
		renderPage();

		await user.type(
			await screen.findByLabelText("Feedback for Nguyen An"),
			"Hi",
		);
		await user.click(screen.getByRole("button", { name: "Save feedback" }));

		await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
	});

	it("shows an error with retry when the attempt cannot load", async () => {
		vi.mocked(getQuizAttempt).mockRejectedValue(new Error("nope"));
		renderPage();

		expect(await screen.findByRole("alert")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
	});
});
