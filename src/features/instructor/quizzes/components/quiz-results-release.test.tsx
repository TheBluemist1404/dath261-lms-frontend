import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuizResultsRelease } from "./quiz-results-release";

describe("QuizResultsRelease", () => {
	it("asks once before releasing results", async () => {
		const user = userEvent.setup();
		const onRelease = vi.fn();

		render(
			<QuizResultsRelease
				releasedAt={null}
				releasing={false}
				error={null}
				onRelease={onRelease}
			/>,
		);

		await user.click(screen.getByRole("button", { name: "Release results" }));
		expect(onRelease).not.toHaveBeenCalled();
		expect(
			screen.getByText("Release results now? This cannot be undone."),
		).toBeInTheDocument();

		await user.click(screen.getByRole("button", { name: "Cancel" }));
		expect(
			screen.getByRole("button", { name: "Release results" }),
		).toBeInTheDocument();

		await user.click(screen.getByRole("button", { name: "Release results" }));
		await user.click(screen.getByRole("button", { name: "Confirm release" }));
		expect(onRelease).toHaveBeenCalledTimes(1);
	});

	it("shows when results were released and offers no button", () => {
		render(
			<QuizResultsRelease
				releasedAt="2026-12-06T10:00:00.000Z"
				releasing={false}
				error={null}
				onRelease={vi.fn()}
			/>,
		);

		expect(screen.getByText(/Results released on/)).toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it("shows the API error", () => {
		render(
			<QuizResultsRelease
				releasedAt={null}
				releasing={false}
				error="Quiz not found."
				onRelease={vi.fn()}
			/>,
		);

		expect(screen.getByRole("alert")).toHaveTextContent("Quiz not found.");
	});
});
