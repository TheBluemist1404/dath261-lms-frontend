import { createFileRoute } from "@tanstack/react-router";
import { requireRole } from "@/features/auth/routing/guards";
import { AttemptReviewPage } from "@/features/instructor/quizzes/components/attempt-review-page";

export const Route = createFileRoute(
	"/_layout/instructor/courses/$courseId/quizzes/$blockId/attempts/$attemptId",
)({
	beforeLoad: requireRole(["lecturer"]),
	component: AttemptReviewRoute,
});

function AttemptReviewRoute() {
	const { courseId, blockId, attemptId } = Route.useParams();

	return (
		<AttemptReviewPage
			courseId={courseId}
			blockId={blockId}
			attemptId={attemptId}
		/>
	);
}
