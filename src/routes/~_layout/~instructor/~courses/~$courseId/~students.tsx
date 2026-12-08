import { createFileRoute } from "@tanstack/react-router";
import { StudentRoster } from "@/features/instructor/enrollments/components/student-roster";

interface StudentsSearch {
	/** Enrollment id of the student whose progress detail is open. */
	student?: string;
}

export const Route = createFileRoute(
	"/_layout/instructor/courses/$courseId/students",
)({
	validateSearch: (search: Record<string, unknown>): StudentsSearch =>
		typeof search.student === "string" && search.student.length > 0
			? { student: search.student }
			: {},
	component: StudentRosterPage,
});

function StudentRosterPage() {
	const { courseId } = Route.useParams();
	const { student } = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<StudentRoster
			courseId={courseId}
			selectedEnrollmentId={student ?? null}
			onSelectStudent={(enrollmentId) =>
				void navigate({
					search: enrollmentId ? { student: enrollmentId } : {},
				})
			}
		/>
	);
}
