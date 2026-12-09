import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getApiErrorMessage } from "@/lib/http/errors";
import { updateUserStatus } from "../api/moderation.api";
import { adminKey, adminUserListQuery } from "../api/moderation.queries";
import { formatDate } from "../format";
import type { AdminUser, UserRoleDto } from "../types";
import {
	ActionButton,
	AdminPage,
	AdminTabs,
	cardClass,
	ErrorState,
	LoadingState,
	Notice,
	SearchField,
} from "./admin-page";
import { dialogCopy } from "./moderation-copy";
import { ModerationDialog } from "./moderation-dialog";

type UserFilter = "ALL" | "ACTIVE" | "SUSPENDED";
const tabs = [
	{ label: "All users", value: "ALL" },
	{ label: "Active", value: "ACTIVE" },
	{ label: "Suspended", value: "SUSPENDED" },
] as const;

const roleLabels: Record<UserRoleDto, string> = {
	STUDENT: "Student",
	LECTURER: "Lecturer",
	ADMIN: "Administrator",
};

// BE PR #36 allows null first and last names.
const fullName = (user: AdminUser) =>
	[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;

/** Figma AD-02 Users: account availability, without changing roles. */
export function UsersPage() {
	const queryClient = useQueryClient();
	const usersQuery = useQuery(adminUserListQuery());
	const [search, setSearch] = useState("");
	const [filter, setFilter] = useState<UserFilter>("ALL");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);

	const users = usersQuery.data?.items ?? [];
	const visible = useMemo(() => {
		const term = search.trim().toLocaleLowerCase();
		return users.filter(
			(user) =>
				(filter === "ALL" || user.status === filter) &&
				`${fullName(user)} ${user.email}`.toLocaleLowerCase().includes(term),
		);
	}, [users, filter, search]);
	const selected =
		visible.find((user) => user.id === selectedId) ?? visible[0] ?? null;
	const suspended = selected?.status === "SUSPENDED";

	const mutation = useMutation({
		mutationFn: ({ user, reason }: { user: AdminUser; reason: string }) =>
			updateUserStatus(user.id, {
				status: user.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED",
				reason,
			}),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: adminKey });
			setDialogOpen(false);
		},
	});

	const copy = selected
		? suspended
			? dialogCopy.restoreUser(fullName(selected))
			: dialogCopy.suspendUser(fullName(selected))
		: null;

	return (
		<AdminPage
			title="Users"
			description="Manage account availability without changing registered account roles."
		>
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<SearchField
					label="Find user"
					placeholder="Search name or email"
					value={search}
					onChange={setSearch}
				/>
				<AdminTabs
					label="Filter users"
					tabs={tabs}
					value={filter}
					onChange={setFilter}
				/>
			</div>

			{usersQuery.isPending ? (
				<LoadingState label="Loading users…" />
			) : usersQuery.isError ? (
				<ErrorState
					message={getApiErrorMessage(
						usersQuery.error,
						"Unable to load users.",
					)}
					onRetry={() => void usersQuery.refetch()}
				/>
			) : (
				<div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
					<div className={`${cardClass} overflow-x-auto`}>
						<table className="w-full min-w-[640px] border-collapse text-left text-sm">
							<thead className="border-b-[2.5px] border-ink bg-yellow text-left text-xs font-bold uppercase tracking-wide text-ink">
								<tr>
									<th scope="col" className="px-4 py-3">
										User
									</th>
									<th scope="col" className="px-4 py-3">
										Account role
									</th>
									<th scope="col" className="px-4 py-3">
										Status
									</th>
									<th scope="col" className="px-4 py-3">
										Registered
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{visible.map((user) => (
									<tr
										key={user.id}
										className={
											user.id === selected?.id
												? "relative bg-primary-subtle/50"
												: "relative hover:bg-yellow/30"
										}
									>
										<td className="px-4 py-3">
											<button
												type="button"
												aria-pressed={user.id === selected?.id}
												aria-label={`${fullName(user)} · ${user.email}`}
												onClick={() => setSelectedId(user.id)}
												className="stretched-link flex items-center gap-3 rounded-md text-left"
											>
												<Avatar name={fullName(user)} size="sm" />
												<span className="min-w-0">
													<span className="block font-semibold text-ink">
														{fullName(user)}
													</span>
													<span className="block text-xs text-muted">
														{user.email}
													</span>
												</span>
											</button>
										</td>
										<td className="px-4 py-3">
											<Badge
												tone={
													user.role === "ADMIN"
														? "info"
														: user.role === "LECTURER"
															? "accent"
															: "neutral"
												}
											>
												{roleLabels[user.role]}
											</Badge>
										</td>
										<td className="px-4 py-3">
											{user.status === "SUSPENDED" ? (
												<Badge tone="error" dot>
													Suspended
												</Badge>
											) : (
												<Badge tone="success" dot>
													Active
												</Badge>
											)}
										</td>
										<td className="px-4 py-3 text-muted tabular-nums">
											{formatDate(user.createdAt)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					{selected && copy && (
						<section
							aria-label="Account summary"
							className={`${cardClass} flex flex-col items-start gap-3 p-5 xl:sticky xl:top-24`}
						>
							<Avatar name={fullName(selected)} size="lg" />
							<h2 className="font-heading text-lg font-bold">
								{fullName(selected)} · Account summary
							</h2>
							<p className="text-xs text-muted">
								{roleLabels[selected.role]} · Registered{" "}
								{formatDate(selected.createdAt)}
							</p>
							<p className="text-xs text-muted">
								Only operational account metadata is shown. Personal notes,
								submissions and grading records are outside this view.
							</p>
							{suspended && (
								<div className="self-stretch">
									<Notice tone="warning" title="Account suspended">
										Sign-in and protected actions are unavailable. Data and
										membership history are retained.
									</Notice>
								</div>
							)}
							<ActionButton
								tone={suspended ? "primary" : "danger"}
								onClick={() => {
									mutation.reset();
									setDialogOpen(true);
								}}
							>
								{suspended ? "Restore account" : "Suspend account"}
							</ActionButton>
						</section>
					)}
				</div>
			)}

			{selected && copy && (
				<ModerationDialog
					open={dialogOpen}
					{...copy}
					busy={mutation.isPending}
					error={
						mutation.isError
							? getApiErrorMessage(
									mutation.error,
									"Unable to update the account. Try again.",
								)
							: null
					}
					onClose={() => setDialogOpen(false)}
					onConfirm={(reason) => mutation.mutate({ user: selected, reason })}
				/>
			)}
		</AdminPage>
	);
}
