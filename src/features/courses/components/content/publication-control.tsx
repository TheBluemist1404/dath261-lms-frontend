import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { CourseStatus } from "../../types/course.types";

interface PublicationControlProps {
	status: CourseStatus;
	busy?: boolean;
	onChange: (status: CourseStatus) => void;
}

export function PublicationControl({
	status,
	busy = false,
	onChange,
}: PublicationControlProps) {
	const nextStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
	return (
		<div className="card flex flex-wrap items-center gap-3 p-4 sm:p-5">
			<div className="mr-auto">
				<p className="text-sm font-semibold">Course publication</p>
				<p className="mt-1 text-sm text-muted">
					{status === "PUBLISHED"
						? "Learners can access this course according to enrollment rules."
						: "This course is currently a draft."}
				</p>
			</div>
			<Badge tone={status === "PUBLISHED" ? "success" : "neutral"} dot>
				{status === "PUBLISHED" ? "Published" : "Draft"}
			</Badge>
			<button
				type="button"
				disabled={busy}
				onClick={() => onChange(nextStatus)}
				className={buttonVariants({
					variant: status === "PUBLISHED" ? "secondary" : "primary",
				})}
			>
				{busy
					? "Saving…"
					: status === "PUBLISHED"
						? "Unpublish course"
						: "Publish course"}
			</button>
		</div>
	);
}
