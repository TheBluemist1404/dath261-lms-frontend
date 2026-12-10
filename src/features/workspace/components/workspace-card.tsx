import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import type { Workspace } from "../types";
import {
	collaboratorLabel,
	pageCountLabel,
	roleLabels,
	visibilityLabels,
	workspaceVisibility,
} from "../workspace-labels";

export function WorkspaceCard({ workspace }: { workspace: Workspace }) {
	return (
		<Link
			to="/workspace/$id"
			params={{ id: workspace.id }}
			className="card card-interactive flex flex-col items-start gap-2 p-6"
		>
			<span className="flex size-11 items-center justify-center rounded-lg border-2 border-ink bg-mint text-ink">
				<Icon name="workspace" />
			</span>
			<h3 className="w-full font-heading text-xl font-semibold leading-7 [overflow-wrap:anywhere]">
				{workspace.name}
			</h3>
			<p className="text-sm leading-[22px] text-muted">
				{pageCountLabel(workspace.pageCount)}
			</p>
			<div className="flex flex-wrap items-center gap-2">
				<p className="rounded-full border-2 border-ink bg-primary-subtle px-2.5 py-0.5 text-xs font-bold leading-5 text-ink">
					{collaboratorLabel(workspace)} ·{" "}
					{roleLabels[workspace.currentUserRole]}
				</p>
				<WorkspaceVisibilityBadge workspace={workspace} />
			</div>
		</Link>
	);
}

export function WorkspaceVisibilityBadge({
	workspace,
}: {
	workspace: Pick<Workspace, "type" | "memberCount">;
}) {
	const visibility = workspaceVisibility(workspace);
	return (
		<Badge tone={visibility === "private" ? "neutral" : "info"}>
			<Icon
				name={visibility === "private" ? "lock" : "users"}
				className="size-3.5"
			/>
			{visibilityLabels[visibility]}
		</Badge>
	);
}
