import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorStatus } from "@/lib/http/errors";
import { workspacePagesQuery, workspaceQuery } from "../api/workspace.queries";
import { getWorkspaceCapabilities } from "../capabilities";
import { buildPageTree } from "../page-tree";
import type { PageSummary, Workspace } from "../types";
import { workspaceVisibility } from "../workspace-labels";
import { NewPageDialog } from "./page-dialogs";
import { PageTreeNav } from "./page-tree-nav";
import { ErrorState, LoadingState } from "./query-state";
import { WorkspaceNotFound } from "./workspace-not-found";

const headerLinkClass = buttonVariants({ variant: "secondary" });

export interface WorkspaceShellContext {
	workspace: Workspace;
	pages: PageSummary[];
	canEdit: boolean;
}

/**
 * Loads a workspace and its pages, then renders the header and page tree around
 * `children`. Shared by the workspace home and page routes.
 */
export function WorkspaceShell({
	workspaceId,
	activePageId,
	children,
}: {
	workspaceId: string;
	activePageId?: string;
	children: (context: WorkspaceShellContext) => ReactNode;
}) {
	const workspace = useQuery(workspaceQuery(workspaceId));
	const pages = useQuery(workspacePagesQuery(workspaceId));
	const [creating, setCreating] = useState(false);

	const failed = workspace.error ?? pages.error;
	if (failed) {
		return getApiErrorStatus(failed) === 404 ? (
			<WorkspaceNotFound />
		) : (
			<ErrorState
				title="Workspace could not be loaded"
				error={failed}
				onRetry={() => {
					workspace.refetch();
					pages.refetch();
				}}
			/>
		);
	}
	if (!workspace.data || !pages.data) {
		return <LoadingState label="Loading workspace…" />;
	}

	const { canEditPages } = getWorkspaceCapabilities(workspace.data);
	const context: WorkspaceShellContext = {
		workspace: workspace.data,
		pages: pages.data,
		canEdit: canEditPages,
	};
	const isPersonal = workspace.data.type === "PERSONAL";
	const isPrivate = workspaceVisibility(workspace.data) === "private";

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<PageHeader
				back={{ label: "All workspaces", to: "/workspace" }}
				eyebrow={
					isPersonal
						? "Default workspace · Private"
						: isPrivate
							? "Private workspace"
							: "Shared workspace"
				}
				title={
					<span className="[overflow-wrap:anywhere]">
						{workspace.data.name}
					</span>
				}
				description={
					isPersonal
						? "Only you can access this workspace. Collaborators cannot be added."
						: isPrivate
							? "Only you can access this workspace. Add members when you need them."
							: "Workspace membership governs access."
				}
				actions={
					<>
						<Link to="/workspace/search" className={headerLinkClass}>
							Search pages
						</Link>
						{!isPersonal && (
							<Link
								to="/workspace/$id/members"
								params={{ id: workspaceId }}
								aria-label={`Members (${workspace.data.memberCount})`}
								className={headerLinkClass}
							>
								Members
								<Badge tone="primary">{workspace.data.memberCount}</Badge>
							</Link>
						)}
						<Link
							to="/workspace/$id/archived-pages"
							params={{ id: workspaceId }}
							className={headerLinkClass}
						>
							Archived pages
						</Link>
						<Link
							to="/workspace/$id/settings"
							params={{ id: workspaceId }}
							aria-label="Workspace settings"
							title="Workspace settings"
							className={buttonVariants({
								variant: "secondary",
								className: "px-2.5",
							})}
						>
							<Icon name="settings" className="size-5" />
						</Link>
					</>
				}
			/>

			{workspace.data.archivedAt && (
				<div className="rounded-xl border-2 border-ink bg-primary-subtle p-4 text-sm text-ink">
					<p className="font-semibold">Workspace archived</p>
					<p className="mt-1">
						Pages are read-only until an Owner restores the workspace.
					</p>
				</div>
			)}

			{pages.data.length === 0 ? (
				children(context)
			) : (
				<div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
					<aside className="card overflow-hidden">
						<h2 className="panel-bar bg-mint">Pages</h2>
						<div className="space-y-4 p-3">
							<PageTreeNav
								workspaceId={workspaceId}
								tree={buildPageTree(pages.data)}
								activePageId={activePageId}
							/>
							{canEditPages && (
								<Button
									variant="secondary"
									className="w-full"
									onClick={() => setCreating(true)}
								>
									New page
								</Button>
							)}
						</div>
					</aside>
					<div className="min-w-0">{children(context)}</div>
				</div>
			)}

			{canEditPages && (
				<NewPageDialog
					open={creating}
					onClose={() => setCreating(false)}
					workspaceId={workspaceId}
					pages={pages.data}
				/>
			)}
		</div>
	);
}
