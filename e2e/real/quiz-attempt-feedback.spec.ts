import { expect, test } from "@playwright/test";
import {
	apiAuth,
	registerAccount,
	SEED,
	SEED_IDS,
	signIn,
	signInNewContext,
} from "./support";

/**
 * A lecturer opens a student's quiz attempt from the roster, reviews the answers
 * against the key and leaves feedback; the student then reads it in the quiz's
 * attempt history (results not released) and gets a notification.
 * Quiz 1 in Algorithms: a queue, false, Prim's + Kruskal's.
 */
const QUIZ_ID = "seed-block-quiz";

test("a lecturer reviews a student's quiz attempt and the student reads the feedback", async ({
	page,
	browser,
	request,
}) => {
	// A fresh student enrolls and submits one attempt (2 of 3 right) through the API.
	const email = await registerAccount(request, "STUDENT", "Mai");
	const studentAuth = await apiAuth(request, email);
	const enroll = await request.post(
		`/api/courses/${SEED_IDS.algorithms}/enrollments/me`,
		{ headers: studentAuth },
	);
	expect(enroll.status(), await enroll.text()).toBe(201);
	const submit = await request.post(
		`/api/courses/${SEED_IDS.algorithms}/quizzes/${QUIZ_ID}/attempts`,
		{
			headers: studentAuth,
			data: {
				answers: [
					{
						questionId: "seed-question-bfs",
						selectedOptionIds: ["seed-option-bfs-stack"],
					},
					{ questionId: "seed-question-dijkstra", booleanAnswer: false },
					{
						questionId: "seed-question-greedy",
						selectedOptionIds: [
							"seed-option-greedy-prim",
							"seed-option-greedy-kruskal",
						],
					},
				],
			},
		},
	);
	expect(submit.status(), await submit.text()).toBe(201);

	// 1. The lecturer finds the student in the roster and opens the attempt.
	const lecturer = await signInNewContext(browser, SEED.lecturer);
	const lp = lecturer.page;
	await lp.goto(`/instructor/courses/${SEED_IDS.algorithms}/students`);
	await lp.getByLabel("Search students").fill(email);
	await lp.getByRole("button", { name: /Mai Student/ }).click();
	await expect(lp).toHaveURL(/\?student=/);
	await lp.getByRole("link", { name: "Review Quiz 1 attempt 1" }).click();
	await expect(lp).toHaveURL(new RegExp(`/quizzes/${QUIZ_ID}/attempts/[^/]+$`));

	// 2. Answers are shown against the key.
	await expect(lp.getByRole("heading", { name: "Quiz 1" })).toBeVisible();
	await expect(lp.getByText("Answers (2/3 correct)")).toBeVisible();
	const bfs = lp
		.getByRole("article")
		.filter({ hasText: "breadth-first search" });
	await expect(bfs.getByText("Incorrect")).toBeVisible();
	await expect(bfs.getByText("A stack")).toBeVisible();
	await expect(bfs.getByText("A queue")).toBeVisible();

	// 3. Leave feedback; it survives a reload.
	const box = lp.getByLabel("Feedback for Mai Student");
	await box.fill("BFS explores level by level, so it needs a queue.");
	await lp.getByRole("button", { name: "Save feedback" }).click();
	await expect(lp.getByText("Feedback saved.")).toBeVisible();
	await lp.reload();
	await expect(box).toHaveValue(
		"BFS explores level by level, so it needs a queue.",
	);

	// Back to the student's progress, which flags the feedback.
	await lp.getByRole("link", { name: "← Back to Mai Student" }).click();
	await expect(lp.getByText("Feedback given")).toBeVisible();
	await lecturer.context.close();

	// 4. The student sees the feedback in the quiz before results are released.
	await signIn(page, email);
	await page.goto(`/courses/${SEED_IDS.algorithms}/learn?block=${QUIZ_ID}`);
	const outline = page.getByRole("navigation", { name: "Course syllabus" });
	await outline.getByRole("button", { name: /Quiz 1/ }).click();
	const feedback = page.getByRole("region", { name: "Lecturer feedback" });
	await expect(
		feedback.getByText("BFS explores level by level, so it needs a queue."),
	).toBeVisible();

	// 5. And has a notification for it.
	await page.goto("/notifications");
	await expect(page.getByText("New feedback").first()).toBeVisible();
});
