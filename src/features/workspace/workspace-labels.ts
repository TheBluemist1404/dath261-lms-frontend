import type { Workspace, WorkspaceMemberRole } from "./types";

export const roleLabels: Record<WorkspaceMemberRole, string> = {
	OWNER: "Owner",
	CO_OWNER: "Co-owner",
	MEMBER: "Member",
};

export function pageCountLabel(count: number) {
	return `${count} ${count === 1 ? "page" : "pages"}`;
}

export type WorkspaceVisibility = "private" | "shared";

/**
 * The personal workspace is always private. Any other workspace is private
 * while its owner is the only member and shared once members are added.
 */
export function workspaceVisibility(
	workspace: Pick<Workspace, "type" | "memberCount">,
): WorkspaceVisibility {
	return workspace.type === "PERSONAL" || workspace.memberCount <= 1
		? "private"
		: "shared";
}

export const visibilityLabels: Record<WorkspaceVisibility, string> = {
	private: "Private",
	shared: "Shared",
};

export function collaboratorLabel(workspace: Pick<Workspace, "memberCount">) {
	const others = workspace.memberCount - 1;
	if (others <= 0) return "Only you";
	return `${others} ${others === 1 ? "collaborator" : "collaborators"}`;
}
