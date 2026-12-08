export interface CourseObjectivesProps {
	description?: string | null;
}

export function CourseObjectives({ description }: CourseObjectivesProps) {
	if (!description?.trim()) return null;

	return (
		<section
			aria-labelledby="course-objectives-heading"
			className="card p-6 overflow-hidden"
		>
			<h2
				id="course-objectives-heading"
				className="panel-bar -mx-6 -mt-6 mb-4 bg-yellow"
			>
				About this course
			</h2>
			<p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
		</section>
	);
}
