import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover, courseInitials } from "@/components/ui/course-cover";
import { publishedCourseListQuery } from "@/features/courses/api/course.queries";

const previewSize = 3;

export function CoursePreview() {
	const { data } = useQuery(publishedCourseListQuery({ limit: previewSize }));
	const courses = data?.data.slice(0, previewSize) ?? [];

	// Loading, failure and an empty catalog all hide the section.
	if (courses.length === 0) return null;

	return (
		<section aria-labelledby="preview-title">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<h2 id="preview-title" className="font-heading text-2xl font-bold">
					Explore courses
				</h2>
				<Link
					to="/catalog"
					className={buttonVariants({ variant: "secondary", size: "sm" })}
				>
					Browse the catalog
				</Link>
			</div>
			<ul className="mt-6 grid gap-4 md:grid-cols-3">
				{courses.map((course) => (
					<li key={course.id}>
						<Link
							to="/courses/$courseId"
							params={{ courseId: course.id }}
							className="card card-interactive flex h-full flex-col p-3"
						>
							<CourseCover
								seed={course.id}
								label={courseInitials(course.title)}
								className="aspect-[16/8]"
							/>
							<h3 className="mt-4 px-1 font-heading text-lg font-bold">
								{course.title}
							</h3>
							{course.description && (
								<p className="mt-1 line-clamp-2 px-1 pb-1 text-sm leading-6 text-muted">
									{course.description}
								</p>
							)}
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
