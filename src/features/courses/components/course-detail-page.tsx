import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { tabClass, tabListClass } from "@/components/ui/tabs";
import { StudentRoster } from "@/features/instructor/enrollments/components/student-roster";
import { getCourse, updateCourseStatus } from "../api/course.api";
import {
	createCourseBlock,
	deleteCourseBlock,
	listCourseBlocks,
	updateCourseBlock,
} from "../api/course-block.api";
import type { Course, CourseStatus } from "../types/course.types";
import type {
	CourseBlock,
	CourseBlockInput,
} from "../types/course-block.types";
import { CourseBlockForm } from "./content/course-block-form";
import { CourseBlockList } from "./content/lesson-list";
import { PublicationControl } from "./content/publication-control";

function nestBlocks(blocks: CourseBlock[]): CourseBlock[] {
	const byId = new Map<string, CourseBlock>();
	for (const block of blocks) byId.set(block.id, { ...block, children: [] });
	const roots: CourseBlock[] = [];
	for (const block of byId.values()) {
		if (block.parentModuleId && byId.has(block.parentModuleId))
			byId.get(block.parentModuleId)?.children?.push(block);
		else roots.push(block);
	}
	return roots;
}

export default function CourseDetailPage() {
	const [activeTab, setActiveTab] = useState<"content" | "students">("content");
	const params = useParams({ strict: false }) as Record<
		string,
		string | undefined
	>;
	const courseId = params.courseId ?? params.id;
	const queryClient = useQueryClient();
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState<CourseBlock | null>(null);
	const [parentModule, setParentModule] = useState<CourseBlock | null>(null);
	const courseQuery = useQuery({
		queryKey: ["courses", courseId],
		enabled: Boolean(courseId),
		queryFn: ({ signal }: { signal: AbortSignal }) =>
			getCourse(courseId as string, signal),
	});
	const blocksQuery = useQuery({
		queryKey: ["course-blocks", courseId],
		enabled: Boolean(courseId),
		queryFn: ({ signal }: { signal: AbortSignal }) =>
			listCourseBlocks(courseId as string, signal),
	});
	const refreshBlocks = () =>
		queryClient.invalidateQueries({ queryKey: ["course-blocks", courseId] });
	const saveBlock = useMutation({
		mutationFn: (
			input:
				| CourseBlockInput
				| (Partial<Omit<CourseBlockInput, "courseId">> & { courseId?: string }),
		) => {
			if (!courseId) {
				throw new Error("Course ID is required");
			}
			if (editing) {
				const { courseId: _courseId, ...patch } = input;
				return updateCourseBlock(courseId, editing.id, patch);
			}
			return createCourseBlock(courseId as string, input as CourseBlockInput);
		},
		onSuccess: async () => {
			await refreshBlocks();
			setFormOpen(false);
			setEditing(null);
			setParentModule(null);
		},
	});
	const deleteBlock = useMutation({
		mutationFn: (blockId: string) =>
			deleteCourseBlock(courseId as string, blockId),
		onSuccess: refreshBlocks,
	});
	const publication = useMutation({
		mutationFn: (status: CourseStatus) =>
			updateCourseStatus(courseId as string, status),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["courses", courseId] });
			await queryClient.invalidateQueries({ queryKey: ["courses"] });
		},
	});
	const blocks = useMemo(
		() => nestBlocks(blocksQuery.data ?? []),
		[blocksQuery.data],
	);

	if (!courseId)
		return (
			<p role="alert" className="text-error">
				Course ID is missing from the route.
			</p>
		);
	if (courseQuery.isPending)
		return <p className="text-sm text-muted">Loading course…</p>;
	if (courseQuery.isError)
		return (
			<div role="alert" className="card p-6">
				<p className="text-error">
					Unable to load course: {courseQuery.error.message}
				</p>
				<button
					type="button"
					onClick={() => void courseQuery.refetch()}
					className="mt-3 rounded-lg border-2 border-ink px-3 py-2"
				>
					Retry
				</button>
			</div>
		);
	const course: Course = courseQuery.data;

	function startCreate(parent: CourseBlock | null = null) {
		setEditing(null);
		setParentModule(parent);
		setFormOpen(true);
	}
	function startEdit(block: CourseBlock) {
		setEditing(block);
		setParentModule(null);
		setFormOpen(true);
	}
	async function remove(block: CourseBlock) {
		if (
			window.confirm(
				`Delete “${block.title}”${block.type === "MODULE" ? " and its child content" : ""}?`,
			)
		) {
			try {
				await deleteBlock.mutateAsync(block.id);
			} catch {
				/* Display mutation error below. */
			}
		}
	}

	return (
		<main className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-ink">
			<PageHeader
				back={{ label: "All courses", to: "/instructor/courses" }}
				eyebrow="Course content"
				title={course.title}
				description={
					<>
						{course.description}
						{course.prerequisites && (
							<span className="mt-1 block">
								<strong>Prerequisites:</strong> {course.prerequisites}
							</span>
						)}
					</>
				}
			/>
			<div
				role="tablist"
				aria-label="Course management sections"
				className={tabListClass}
			>
				<button
					type="button"
					role="tab"
					aria-selected={activeTab === "content"}
					onClick={() => setActiveTab("content")}
					className={tabClass(activeTab === "content")}
				>
					Content
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={activeTab === "students"}
					onClick={() => setActiveTab("students")}
					className={tabClass(activeTab === "students")}
				>
					Students
				</button>
			</div>

			{activeTab === "students" ? (
				<StudentRoster courseId={course.id} />
			) : (
				<>
					<PublicationControl
						status={course.status}
						busy={publication.isPending}
						onChange={(status) => publication.mutate(status)}
					/>
					{publication.isError && (
						<p role="alert" className="text-sm text-error">
							Unable to update publication: {publication.error.message}
						</p>
					)}
					<section className="flex flex-col gap-4">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div>
								<h2 className="font-heading text-lg font-bold">
									Modules and learning blocks
								</h2>
								<p className="mt-1 text-sm text-muted">
									Modules contain text, file, video, or quiz blocks. Quizzes can
									also sit at the top level.
								</p>
							</div>
							<div className="flex flex-wrap gap-2">
								<Link
									to="/instructor/courses/$courseId/quizzes/new"
									params={{ courseId: course.id }}
									className={buttonVariants({ variant: "secondary" })}
								>
									<Icon name="plus" className="size-4" />
									Add quiz
								</Link>
								<button
									type="button"
									onClick={() => startCreate()}
									className={buttonVariants({ variant: "secondary" })}
								>
									Add module
								</button>
							</div>
						</div>
						{formOpen && (
							<section className="card p-5">
								<h3 className="mb-4 font-semibold">
									{editing
										? "Edit block"
										: parentModule
											? `Add content to ${parentModule.title}`
											: "Add course block"}
								</h3>
								<CourseBlockForm
									key={editing?.id ?? parentModule?.id ?? "new-root"}
									courseId={course.id}
									mode={editing ? "edit" : "create"}
									initialBlock={editing}
									parentModuleId={parentModule?.id ?? null}
									position={
										parentModule
											? (parentModule.children?.length ?? 0)
											: blocks.length
									}
									busy={saveBlock.isPending}
									onSubmit={async (input) => {
										await saveBlock.mutateAsync(input);
									}}
									onCancel={() => {
										setFormOpen(false);
										setEditing(null);
										setParentModule(null);
									}}
								/>
								{saveBlock.isError && (
									<p role="alert" className="mt-3 text-sm text-error">
										Unable to save block: {saveBlock.error.message}
									</p>
								)}
							</section>
						)}
						{deleteBlock.isError && (
							<p role="alert" className="text-sm text-error">
								Unable to delete block: {deleteBlock.error.message}
							</p>
						)}
						<CourseBlockList
							blocks={blocks}
							loading={blocksQuery.isPending}
							error={blocksQuery.isError ? blocksQuery.error.message : null}
							onCreate={() => startCreate()}
							onCreateChild={(module) => startCreate(module)}
							onEdit={startEdit}
							onDelete={(block) => void remove(block)}
						/>
						{blocksQuery.isError && (
							<button
								type="button"
								className="self-start rounded-lg border-2 border-ink px-3 py-2 text-sm font-semibold"
								onClick={() => void blocksQuery.refetch()}
							>
								Retry loading content
							</button>
						)}
					</section>
				</>
			)}
		</main>
	);
}
