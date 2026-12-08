import { Icon } from "@/components/ui/icon";

export interface CoursePrerequisitesProps {
	prerequisites: string | null;
}

export function CoursePrerequisites({
	prerequisites,
}: CoursePrerequisitesProps) {
	const trimmed = prerequisites?.trim();

	return (
		<section
			aria-labelledby="course-prerequisites-heading"
			className="card overflow-hidden"
		>
			<div className="panel-bar justify-start bg-mint">
				<Icon name="checkCircle" className="size-5 text-ink" />
				<h2 id="course-prerequisites-heading" className="text-ink">
					Prerequisites & Preparation
				</h2>
			</div>

			<div className="p-6 text-sm leading-relaxed text-muted">
				{trimmed ? (
					<div className="flex flex-col gap-2">
						<p className="text-ink">{trimmed}</p>
						<p className="text-xs text-muted">
							Review these prerequisites to ensure you have the recommended
							foundations before enrolling.
						</p>
					</div>
				) : (
					<p>
						No prior prerequisites are required for this course. Beginners and
						learners of all backgrounds are welcome to participate.
					</p>
				)}
			</div>
		</section>
	);
}
