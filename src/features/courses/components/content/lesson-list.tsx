import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, type IconName } from "@/components/ui/icon";
import type {
	CourseBlock,
	CourseBlockType,
} from "../../types/course-block.types";

const typeIcons: Partial<Record<CourseBlockType, IconName>> = {
	MODULE: "book",
	TEXT: "file",
	FILE: "file",
	VIDEO: "play",
	QUIZ: "checkCircle",
};

const typeLabels: Partial<Record<CourseBlockType, string>> = {
	MODULE: "Module",
	TEXT: "Text",
	FILE: "File",
	VIDEO: "Video",
	QUIZ: "Quiz",
};

/** One readable line about a block's content, instead of its raw JSON. */
function contentSummary(block: CourseBlock): string | null {
	const content = block.content ?? {};
	const text = typeof content.text === "string" ? content.text : null;
	if (text) {
		const firstLine = text
			.split("\n")
			.map((line) => line.replace(/^#+\s*/, "").trim())
			.find(Boolean);
		return firstLine ?? null;
	}
	if (typeof content.fileName === "string") return content.fileName;
	if (typeof content.durationSeconds === "number") {
		const minutes = Math.floor(content.durationSeconds / 60);
		const seconds = String(content.durationSeconds % 60).padStart(2, "0");
		return `Video · ${minutes}:${seconds}`;
	}
	if (typeof content.url === "string") return content.url;
	return null;
}

function TypeChip({ type }: { type: CourseBlockType }) {
	return (
		<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-yellow text-ink">
			<Icon name={typeIcons[type] ?? "file"} className="size-4" />
		</span>
	);
}

interface CourseBlockListProps {
	blocks: CourseBlock[];
	loading?: boolean;
	error?: string | null;
	onEdit: (block: CourseBlock) => void;
	onDelete: (block: CourseBlock) => void;
	onCreateChild?: (module: CourseBlock) => void;
	onCreate?: () => void;
}

export function CourseBlockList({
	blocks,
	loading = false,
	error = null,
	onEdit,
	onDelete,
	onCreateChild,
	onCreate,
}: CourseBlockListProps) {
	if (loading) {
		return <p className="p-6 text-sm text-muted">Loading course content…</p>;
	}

	if (error) {
		return (
			<p role="alert" className="p-6 text-sm text-error">
				{error}
			</p>
		);
	}

	if (!blocks.length) {
		return (
			<EmptyState
				icon="book"
				title="No content blocks yet"
				description="Start by adding a module, then add learning content inside it."
				action={
					onCreate && (
						<button
							type="button"
							onClick={onCreate}
							className={buttonVariants()}
						>
							Add module
						</button>
					)
				}
			/>
		);
	}

	const ordered = [...blocks].sort((a, b) => a.position - b.position);

	const small = (variant: "primary" | "secondary" | "danger-ghost") =>
		buttonVariants({ variant, size: "sm" });

	return (
		<div className="flex flex-col gap-4">
			{ordered.map((block) => {
				const summary = contentSummary(block);
				return (
					<article key={block.id} className="card overflow-hidden">
						{/* The title covers this header row: a click opens the block's
						    editor (quiz settings for quizzes). Actions sit above it. */}
						<div className="relative flex flex-col gap-3 p-4 hover:bg-yellow/20 sm:flex-row sm:items-center sm:p-5">
							<div className="flex min-w-0 flex-1 items-center gap-3">
								<TypeChip type={block.type} />
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-2">
										<Badge
											tone={block.type === "MODULE" ? "primary" : "neutral"}
										>
											{typeLabels[block.type] ?? block.type}
										</Badge>
										<span className="text-xs text-muted">
											Position {block.position + 1}
										</span>
									</div>
									<h3 className="mt-1 font-heading text-base font-bold">
										{block.type === "QUIZ" ? (
											<Link
												to="/instructor/courses/$courseId/quizzes/$blockId/edit"
												params={{
													courseId: block.courseId,
													blockId: block.id,
												}}
												className="stretched-link"
											>
												{block.title}
											</Link>
										) : (
											<button
												type="button"
												onClick={() => onEdit(block)}
												className="stretched-link text-left"
											>
												{block.title}
											</button>
										)}
									</h3>
									{summary && (
										<p className="mt-0.5 truncate text-sm text-muted">
											{summary}
										</p>
									)}
								</div>
							</div>

							<div className="relative z-10 flex flex-wrap gap-2">
								{block.type === "QUIZ" && (
									<Link
										to="/instructor/courses/$courseId/quizzes/$blockId/edit"
										params={{
											courseId: block.courseId,
											blockId: block.id,
										}}
										className={small("primary")}
									>
										Configure quiz
									</Link>
								)}
								<button
									type="button"
									onClick={() => onEdit(block)}
									className={small("secondary")}
								>
									Edit
								</button>
								{block.type === "MODULE" && onCreateChild && (
									<button
										type="button"
										onClick={() => onCreateChild(block)}
										className={small("secondary")}
									>
										<Icon name="plus" className="size-3.5" />
										Add child
									</button>
								)}
								{block.type === "MODULE" && (
									<Link
										to="/instructor/courses/$courseId/quizzes/new"
										params={{ courseId: block.courseId }}
										search={{ moduleId: block.id }}
										className={small("secondary")}
									>
										<Icon name="plus" className="size-3.5" />
										Add quiz
									</Link>
								)}
								<button
									type="button"
									onClick={() => onDelete(block)}
									className={small("danger-ghost")}
								>
									Delete
								</button>
							</div>
						</div>

						{block.type === "MODULE" && block.children?.length ? (
							<ul className="divide-y divide-border border-t-2 border-ink bg-canvas/60">
								{[...block.children]
									.sort((a, b) => a.position - b.position)
									.map((child) => (
										<li
											key={child.id}
											className="flex flex-wrap items-center gap-3 px-4 py-2.5 sm:pl-16"
										>
											<Icon
												name={typeIcons[child.type] ?? "file"}
												className="size-4 text-muted"
											/>
											<span className="text-xs font-semibold uppercase tracking-wide text-muted">
												{typeLabels[child.type] ?? child.type}
											</span>
											<span className="min-w-0 flex-1 text-sm font-medium">
												{child.title}
											</span>
											{child.type === "QUIZ" && (
												<Link
													to="/instructor/courses/$courseId/quizzes/$blockId/edit"
													params={{
														courseId: child.courseId,
														blockId: child.id,
													}}
													className={buttonVariants({
														variant: "ghost",
														size: "sm",
													})}
												>
													Configure
												</Link>
											)}
											<button
												type="button"
												onClick={() => onEdit(child)}
												className={buttonVariants({
													variant: "ghost",
													size: "sm",
												})}
											>
												Edit
											</button>
											<button
												type="button"
												onClick={() => onDelete(child)}
												className={small("danger-ghost")}
											>
												Delete
											</button>
										</li>
									))}
							</ul>
						) : null}
					</article>
				);
			})}
		</div>
	);
}
