import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover, courseInitials } from "@/components/ui/course-cover";
import {
	useResumePosition,
	useStudentProgress,
} from "../api/enrollment.queries";
import type { MyCourseItemDto } from "../types/enrollment.types";
import { buildCourseResumeSearch } from "../utils/resume-link";

export interface MyCourseCardProps {
	item: MyCourseItemDto;
}

export function MyCourseCard({ item }: MyCourseCardProps) {
	const { course, state } = item;
	const isUnavailable = state === "UNAVAILABLE";
	const isCompleted = state === "COMPLETED";

	const { data: resumeData } = useResumePosition(item.courseId, {
		enabled: state === "IN_PROGRESS",
	});

	const { data: progressData } = useStudentProgress(item.courseId, {
		enabled: state === "IN_PROGRESS" || state === "COMPLETED",
	});

	const progressPercentage =
		state === "COMPLETED"
			? 100
			: (progressData?.progress?.learningProgressPercentage ?? 0);

	const resumeSearch = buildCourseResumeSearch(resumeData);

	return (
		<article className="card card-interactive relative flex min-w-0 flex-col justify-between p-3">
			<CourseCover
				seed={item.courseId}
				label={courseInitials(course.title)}
				className="aspect-[16/6]"
			/>
			<div className="flex flex-col gap-3 px-2 pt-4">
				<div className="flex items-center justify-between gap-2">
					<span className="truncate text-xs font-semibold uppercase tracking-wider text-muted">
						Course
					</span>
					{state === "IN_PROGRESS" && (
						<Badge tone="primary" dot>
							In Progress
						</Badge>
					)}
					{state === "UNAVAILABLE" && (
						<Badge tone="warning" dot>
							Unavailable
						</Badge>
					)}
					{state === "COMPLETED" && (
						<Badge tone="success" dot>
							Completed
						</Badge>
					)}
				</div>

				<h3 className="font-heading text-lg font-bold text-ink">
					{/* The title link covers the whole card: enrolled learners go
					    straight back into the reader, unavailable courses to details. */}
					{isUnavailable ? (
						<Link
							to="/courses/$courseId"
							params={{ courseId: item.courseId }}
							className="stretched-link transition-colors hover:text-primary"
						>
							{course.title}
						</Link>
					) : (
						<Link
							to="/courses/$courseId/learn"
							params={{ courseId: item.courseId }}
							search={resumeSearch}
							className="stretched-link transition-colors hover:text-primary"
						>
							{course.title}
						</Link>
					)}
				</h3>

				<div className="flex flex-col gap-1.5 pt-2">
					<div className="flex items-center justify-between text-xs text-muted">
						{isUnavailable ? (
							<span>Progress preserved</span>
						) : isCompleted ? (
							<span>Completed</span>
						) : (
							<span>Progress</span>
						)}
						<span className="font-semibold text-ink tabular-nums">
							{progressPercentage}%
						</span>
					</div>
					<div className="meter">
						<div
							className={`meter-fill ${
								isUnavailable
									? "bg-coral"
									: isCompleted
										? "bg-mint"
										: "bg-yellow"
							}`}
							style={{ width: `${Math.min(100, progressPercentage)}%` }}
						/>
					</div>
				</div>

				{isUnavailable && (
					<p className="rounded-lg bg-subtle p-2.5 text-xs text-muted">
						This course is temporarily unavailable. Your enrollment history and
						completed progress are safely preserved.
					</p>
				)}
			</div>

			<div className="mx-2 mt-5 [&>*]:relative [&>*]:z-10 mb-2 flex items-center gap-2 border-t-2 border-ink pt-4">
				{state === "IN_PROGRESS" && (
					<>
						<Link
							to="/courses/$courseId/learn"
							params={{ courseId: item.courseId }}
							search={resumeSearch}
							className={buttonVariants({
								variant: "primary",
								size: "sm",
								className: "flex-1 justify-center",
							})}
						>
							Resume Learning
						</Link>
						<Link
							to="/courses/$courseId"
							params={{ courseId: item.courseId }}
							className={buttonVariants({
								variant: "outline",
								size: "sm",
								className: "justify-center",
							})}
						>
							Details
						</Link>
					</>
				)}

				{state === "UNAVAILABLE" && (
					<Link
						to="/courses/$courseId"
						params={{ courseId: item.courseId }}
						className={buttonVariants({
							variant: "secondary",
							size: "sm",
							className: "w-full justify-center",
						})}
					>
						View Details
					</Link>
				)}

				{state === "COMPLETED" && (
					<Link
						to="/courses/$courseId/learn"
						params={{ courseId: item.courseId }}
						className={buttonVariants({
							variant: "secondary",
							size: "sm",
							className: "w-full justify-center",
						})}
					>
						Review Course
					</Link>
				)}
			</div>
		</article>
	);
}
