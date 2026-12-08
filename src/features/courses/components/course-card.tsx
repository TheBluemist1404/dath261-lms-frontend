import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { CourseCover, courseInitials } from "@/components/ui/course-cover";
import { Icon } from "@/components/ui/icon";
import { type Course, isEnrollmentClosed } from "../types/course.types";

export interface CourseCardProps {
	course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
	const isClosed = isEnrollmentClosed(course);

	return (
		<Link
			to="/courses/$courseId"
			params={{ courseId: course.id }}
			className="group card card-interactive flex flex-col justify-between p-3"
		>
			<div className="flex flex-col gap-3">
				<div className="relative">
					<CourseCover
						seed={course.id}
						label={courseInitials(course.title)}
						className="aspect-[16/7]"
					/>
					<div className="absolute top-3 right-3">
						{isClosed ? (
							<Badge tone="warning" dot className="bg-surface">
								Closed
							</Badge>
						) : (
							<Badge tone="success" dot className="bg-surface">
								Open
							</Badge>
						)}
					</div>
				</div>

				<div className="flex flex-col gap-1.5 px-2 pt-1">
					<h3 className="font-heading text-lg font-bold text-ink transition-colors group-hover:text-primary line-clamp-2">
						{course.title}
					</h3>
					<p className="text-sm leading-relaxed text-muted line-clamp-2">
						{course.description ||
							"Comprehensive university course curriculum and study materials."}
					</p>
				</div>
			</div>

			<div className="mx-2 mt-5 mb-1 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
				<div className="flex items-center gap-1.5 font-medium text-ink">
					<Icon name="users" className="size-4 text-muted" />
					<span className="truncate max-w-[150px]">
						{course.lecturer?.name || "Faculty Lecturer"}
					</span>
				</div>
				<Badge>Self-paced</Badge>
			</div>
		</Link>
	);
}
