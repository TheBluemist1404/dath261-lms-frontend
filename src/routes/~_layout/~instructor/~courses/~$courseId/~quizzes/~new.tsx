import { createFileRoute } from "@tanstack/react-router";

import { requireRole } from "@/features/auth/routing/guards";

import { QuizAuthoringPage } from "@/features/instructor/quizzes/components/quiz-authoring-page";

export const Route = createFileRoute(
	"/_layout/instructor/courses/$courseId/quizzes/new",
)({
	beforeLoad: requireRole(["lecturer"]),
	// Set by a module's "Add quiz" button so the quiz is created inside that module.
	validateSearch: (search: Record<string, unknown>): { moduleId?: string } =>
		typeof search.moduleId === "string" && search.moduleId
			? { moduleId: search.moduleId }
			: {},

	component: NewQuizRoute,
});

function NewQuizRoute() {
	const { courseId } = Route.useParams();
	const { moduleId } = Route.useSearch();

	return <QuizAuthoringPage courseId={courseId} parentModuleId={moduleId} />;
}
