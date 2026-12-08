import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { createTestQueryClient } from "@/test/render";
import { getStudentProgress } from "../api/instructor-enrollment.api";
import { StudentProgressDetail } from "./student-progress-detail";

vi.mock("../api/instructor-enrollment.api", () => ({
	getStudentProgress: vi.fn(),
	completeEnrollment: vi.fn(),
	getCourseRoster: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		params,
		"aria-label": ariaLabel,
	}: {
		children: ReactNode;
		params?: Record<string, string>;
		"aria-label"?: string;
	}) => (
		<a
			href={
				params?.attemptId
					? `/review/${params.blockId}/${params.attemptId}`
					: "/"
			}
			aria-label={ariaLabel}
		>
			{children}
		</a>
	),
}));
describe("StudentProgressDetail", () => {
	it("renders overall and per-block progress", async () => {
		vi.mocked(getStudentProgress).mockResolvedValue({
			enrollment: {
				id: "enrollment-1",
				status: "ACTIVE",
				enrolledAt: "2026-10-01T08:00:00.000Z",
				leftAt: null,
				completedAt: null,
			},
			student: {
				id: "student-1",
				firstName: "Nguyen",
				lastName: "An",
				email: "an@example.com",
			},
			progress: {
				totalItems: 10,
				completedItems: 6,
				learningProgressPercentage: 60,
				totalQuizzes: 3,
				completedQuizzes: 2,
				quizCompletionPercentage: 66.67,
			},
			items: [
				{
					courseBlockId: "block-1",
					type: "TEXT",
					title: "Introduction",
					position: 1,
					parentModuleId: null,
					completed: true,
					completedAt: "2026-10-02T08:00:00.000Z",
				},
			],
			quizAttempts: [],
			assignmentSubmissions: [],
		});

		const client = createTestQueryClient();

		render(
			<QueryClientProvider client={client}>
				<StudentProgressDetail
					courseId="course-1"
					enrollmentId="enrollment-1"
				/>
			</QueryClientProvider>,
		);

		expect(await screen.findByText("Nguyen An")).toBeInTheDocument();
		expect(screen.getByText("60%")).toBeInTheDocument();
		expect(screen.getByText("Introduction")).toBeInTheDocument();
	});

	it("links each submitted quiz attempt to its review and flags feedback", async () => {
		vi.mocked(getStudentProgress).mockResolvedValue({
			enrollment: {
				id: "enrollment-1",
				status: "ACTIVE",
				enrolledAt: "2026-10-01T08:00:00.000Z",
				leftAt: null,
				completedAt: null,
			},
			student: {
				id: "student-1",
				firstName: "Nguyen",
				lastName: "An",
				email: "an@example.com",
			},
			progress: {
				totalItems: 1,
				completedItems: 1,
				learningProgressPercentage: 100,
				totalQuizzes: 1,
				completedQuizzes: 1,
				quizCompletionPercentage: 100,
			},
			items: [],
			quizAttempts: [
				{
					id: "attempt-2",
					courseBlockId: "quiz-1",
					attemptNumber: 2,
					status: "SUBMITTED",
					answers: [],
					score: "50.00",
					startedAt: "2026-10-04T08:00:00.000Z",
					submittedAt: "2026-10-04T08:20:00.000Z",
					gradedAt: null,
					feedback: null,
					feedbackAt: null,
					quizBlock: { title: "Quiz 1" },
				},
				{
					id: "attempt-1",
					courseBlockId: "quiz-1",
					attemptNumber: 1,
					status: "SUBMITTED",
					answers: [],
					score: "85.50",
					startedAt: "2026-10-03T08:00:00.000Z",
					submittedAt: "2026-10-03T08:20:00.000Z",
					gradedAt: null,
					feedback: "Good work",
					feedbackAt: "2026-10-05T08:00:00.000Z",
					quizBlock: { title: "Quiz 1" },
				},
			],
			assignmentSubmissions: [],
		});

		render(
			<QueryClientProvider client={createTestQueryClient()}>
				<StudentProgressDetail
					courseId="course-1"
					enrollmentId="enrollment-1"
				/>
			</QueryClientProvider>,
		);

		const review = await screen.findByRole("link", {
			name: "Review Quiz 1 attempt 1",
		});
		expect(review).toHaveAttribute("href", "/review/quiz-1/attempt-1");
		expect(
			screen.getByRole("link", { name: "Review Quiz 1 attempt 2" }),
		).toHaveAttribute("href", "/review/quiz-1/attempt-2");
		expect(screen.getAllByText("Feedback given")).toHaveLength(1);
	});
});
