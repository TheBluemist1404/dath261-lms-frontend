import { useQuery } from "@tanstack/react-query";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { PasswordField } from "@/features/auth/components/password-field";
import {
	ErrorState,
	LoadingState,
} from "@/features/workspace/components/query-state";
import { formatDate } from "@/lib/format/date";
import { getApiErrorMessage } from "@/lib/http/errors";
import {
	fullNameOf,
	myProfileQuery,
	useChangeMyPassword,
	useUpdateMyProfile,
} from "../api/profile.queries";
import type { UserProfileDto } from "../types";

const NAME_MAX = 100;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

const roleLabels: Record<UserProfileDto["role"], string> = {
	STUDENT: "Student",
	LECTURER: "Lecturer",
	ADMIN: "Admin",
};

/** The signed-in user's own profile: account summary, name and password. */
export function ProfilePage() {
	const profile = useQuery(myProfileQuery());

	return (
		<section className="mx-auto flex w-full max-w-5xl flex-col gap-6 text-ink">
			<PageHeader
				eyebrow="Account"
				title="Your profile"
				description="Your name is shown to people in your courses and workspaces."
			/>

			{profile.isPending ? (
				<LoadingState label="Loading your profile…" />
			) : profile.isError ? (
				<ErrorState
					title="Couldn't load your profile"
					error={profile.error}
					onRetry={() => void profile.refetch()}
				/>
			) : (
				<div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
					<AccountSummary profile={profile.data} />
					<div className="flex min-w-0 flex-col gap-6">
						<NameForm profile={profile.data} />
						<PasswordForm />
					</div>
				</div>
			)}
		</section>
	);
}

function AccountSummary({ profile }: { profile: UserProfileDto }) {
	const name = fullNameOf(profile) || profile.email;
	return (
		<Panel
			title="Account"
			titleId="profile-account"
			tone="lilac"
			className="lg:self-start"
		>
			<div className="flex flex-col items-start gap-4">
				<Avatar name={name} size="lg" className="size-16 text-xl" />
				<div className="min-w-0">
					<p className="font-heading text-2xl font-bold leading-tight break-words">
						{name}
					</p>
					<p className="mt-1 text-sm break-all text-muted">{profile.email}</p>
				</div>
				<dl className="grid w-full grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 border-t-2 border-ink pt-4 text-sm">
					<dt className="font-semibold text-muted">Role</dt>
					<dd>
						<span className={badgeVariants("primary")}>
							{roleLabels[profile.role]}
						</span>
					</dd>
					<dt className="font-semibold text-muted">Status</dt>
					<dd>
						<span
							className={badgeVariants(
								profile.status === "ACTIVE" ? "success" : "error",
							)}
						>
							{profile.status === "ACTIVE" ? "Active" : "Suspended"}
						</span>
					</dd>
					<dt className="font-semibold text-muted">Member since</dt>
					<dd className="font-semibold">{formatDate(profile.createdAt)}</dd>
				</dl>
				<p className="text-xs text-muted">
					Email and role can't be changed here. Contact an admin if they are
					wrong.
				</p>
			</div>
		</Panel>
	);
}

function validateName(value: string, label: string): string | null {
	const trimmed = value.trim();
	if (!trimmed) return `${label} is required.`;
	if (trimmed.length > NAME_MAX)
		return `${label} must be ${NAME_MAX} characters or fewer.`;
	return null;
}

function NameForm({ profile }: { profile: UserProfileDto }) {
	const [firstName, setFirstName] = useState(profile.firstName ?? "");
	const [lastName, setLastName] = useState(profile.lastName ?? "");
	const [errors, setErrors] = useState<{
		firstName?: string | null;
		lastName?: string | null;
	}>({});
	const [saved, setSaved] = useState(false);
	const update = useUpdateMyProfile();

	useEffect(() => {
		setFirstName(profile.firstName ?? "");
		setLastName(profile.lastName ?? "");
	}, [profile.firstName, profile.lastName]);

	const unchanged =
		firstName.trim() === (profile.firstName ?? "") &&
		lastName.trim() === (profile.lastName ?? "");

	function handleSubmit(event: FormEvent) {
		event.preventDefault();
		const next = {
			firstName: validateName(firstName, "First name"),
			lastName: validateName(lastName, "Last name"),
		};
		setErrors(next);
		setSaved(false);
		if (next.firstName || next.lastName) return;
		update.mutate(
			{ firstName: firstName.trim(), lastName: lastName.trim() },
			{ onSuccess: () => setSaved(true) },
		);
	}

	return (
		<Panel title="Personal details" titleId="profile-details" tone="yellow">
			<form
				onSubmit={handleSubmit}
				noValidate
				className="flex flex-col gap-4"
				aria-labelledby="profile-details"
			>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<TextField
						id="profile-first-name"
						label="First name"
						autoComplete="given-name"
						value={firstName}
						error={errors.firstName}
						disabled={update.isPending}
						onChange={(value) => {
							setFirstName(value);
							setSaved(false);
							if (errors.firstName)
								setErrors((e) => ({ ...e, firstName: null }));
						}}
					/>
					<TextField
						id="profile-last-name"
						label="Last name"
						autoComplete="family-name"
						value={lastName}
						error={errors.lastName}
						disabled={update.isPending}
						onChange={(value) => {
							setLastName(value);
							setSaved(false);
							if (errors.lastName) setErrors((e) => ({ ...e, lastName: null }));
						}}
					/>
				</div>
				<FormFooter
					error={
						update.isError
							? getApiErrorMessage(
									update.error,
									"Couldn't save your name. Try again.",
								)
							: null
					}
					success={saved ? "Your name is saved." : null}
				>
					<Button
						type="submit"
						loading={update.isPending}
						loadingText="Saving…"
						disabled={unchanged}
					>
						Save changes
					</Button>
				</FormFooter>
			</form>
		</Panel>
	);
}

function PasswordForm() {
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [errors, setErrors] = useState<{
		current?: string | null;
		next?: string | null;
		confirm?: string | null;
	}>({});
	const [done, setDone] = useState(false);
	const change = useChangeMyPassword();

	function handleSubmit(event: FormEvent) {
		event.preventDefault();
		const next = {
			current: currentPassword ? null : "Enter your current password.",
			next:
				newPassword.length < PASSWORD_MIN
					? `Use at least ${PASSWORD_MIN} characters.`
					: newPassword.length > PASSWORD_MAX
						? `Use ${PASSWORD_MAX} characters or fewer.`
						: newPassword === currentPassword
							? "Choose a password different from the current one."
							: null,
			confirm:
				confirmPassword === newPassword ? null : "Passwords don't match.",
		};
		setErrors(next);
		setDone(false);
		if (next.current || next.next || next.confirm) return;
		change.mutate(
			{ currentPassword, newPassword },
			{
				onSuccess: () => {
					setCurrentPassword("");
					setNewPassword("");
					setConfirmPassword("");
					setDone(true);
				},
			},
		);
	}

	return (
		<Panel title="Password" titleId="profile-password" tone="mint">
			<form
				onSubmit={handleSubmit}
				noValidate
				className="flex flex-col gap-4"
				aria-labelledby="profile-password"
			>
				<PasswordField
					id="profile-current-password"
					name="currentPassword"
					label="Current password"
					autoComplete="current-password"
					value={currentPassword}
					error={errors.current}
					disabled={change.isPending}
					onChange={(e) => {
						setCurrentPassword(e.target.value);
						setDone(false);
						if (errors.current) setErrors((v) => ({ ...v, current: null }));
					}}
				/>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<PasswordField
						id="profile-new-password"
						name="newPassword"
						label="New password"
						autoComplete="new-password"
						hint={`${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`}
						value={newPassword}
						error={errors.next}
						disabled={change.isPending}
						onChange={(e) => {
							setNewPassword(e.target.value);
							setDone(false);
							if (errors.next) setErrors((v) => ({ ...v, next: null }));
						}}
					/>
					<PasswordField
						id="profile-confirm-password"
						name="confirmPassword"
						label="Confirm new password"
						autoComplete="new-password"
						value={confirmPassword}
						error={errors.confirm}
						disabled={change.isPending}
						onChange={(e) => {
							setConfirmPassword(e.target.value);
							setDone(false);
							if (errors.confirm) setErrors((v) => ({ ...v, confirm: null }));
						}}
					/>
				</div>
				<FormFooter
					error={
						change.isError
							? getApiErrorMessage(
									change.error,
									"Couldn't change your password. Try again.",
								)
							: null
					}
					success={
						done
							? "Password changed. Other devices have been signed out."
							: null
					}
				>
					<Button
						type="submit"
						loading={change.isPending}
						loadingText="Changing…"
					>
						Change password
					</Button>
				</FormFooter>
			</form>
		</Panel>
	);
}

function TextField({
	id,
	label,
	value,
	onChange,
	error,
	autoComplete,
	disabled,
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	error?: string | null;
	autoComplete?: string;
	disabled?: boolean;
}) {
	const errorId = `${id}-error`;
	return (
		<div className="flex flex-col gap-1.5">
			<label htmlFor={id} className="text-xs font-semibold text-ink">
				{label}
			</label>
			<input
				id={id}
				type="text"
				autoComplete={autoComplete}
				value={value}
				maxLength={NAME_MAX + 20}
				onChange={(e) => onChange(e.target.value)}
				disabled={disabled}
				aria-invalid={Boolean(error)}
				aria-describedby={error ? errorId : undefined}
				className={`field h-11 ${error ? "border-error" : ""}`}
			/>
			{error ? (
				<p id={errorId} role="alert" className="text-xs text-error">
					{error}
				</p>
			) : null}
		</div>
	);
}

function FormFooter({
	error,
	success,
	children,
}: {
	error: string | null;
	success: string | null;
	children: ReactNode;
}) {
	return (
		<div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="min-h-5 text-sm">
				{error ? (
					<p role="alert" className="font-semibold text-error">
						{error}
					</p>
				) : success ? (
					<output className="block font-semibold text-success">
						{success}
					</output>
				) : null}
			</div>
			{children}
		</div>
	);
}
