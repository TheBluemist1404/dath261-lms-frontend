import type { ButtonHTMLAttributes, ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { segmentClass, segmentListClass } from "@/components/ui/tabs";

// Shared building blocks for the admin screens (Figma AD-02 to AD-05):
// main content gap 24, cards with radius 12 and a 1px border.

export const cardClass = "card";

export function AdminPage({
	title,
	description,
	children,
}: {
	title: string;
	description: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-ink">
			<PageHeader
				eyebrow="Administration"
				title={title}
				description={description}
			/>
			{children}
		</section>
	);
}

export function AdminTabs<T extends string>({
	label,
	tabs,
	value,
	onChange,
}: {
	label: string;
	tabs: ReadonlyArray<{ label: string; value: T }>;
	value: T;
	onChange: (value: T) => void;
}) {
	return (
		<div className={segmentListClass} role="tablist" aria-label={label}>
			{tabs.map((tab) => (
				<button
					key={tab.value}
					type="button"
					role="tab"
					aria-selected={value === tab.value}
					onClick={() => onChange(tab.value)}
					className={segmentClass(value === tab.value, "px-4")}
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}

export function SearchField({
	label,
	placeholder,
	value,
	onChange,
}: {
	label: string;
	placeholder: string;
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<label className="flex w-full max-w-[400px] flex-col gap-1.5">
			<span className="text-sm font-semibold">{label}</span>
			<input
				type="search"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				className="field"
			/>
		</label>
	);
}

export function EmptyState({ title, body }: { title: string; body: string }) {
	return (
		<div className={`${cardClass} flex flex-col gap-2 p-4 text-left`}>
			<span className="text-ink">
				<Icon name="book" />
			</span>
			<h2 className="text-xl leading-7">{title}</h2>
			<p className="text-sm text-muted">{body}</p>
		</div>
	);
}

export function LoadingState({ label }: { label: string }) {
	return (
		<output className={`${cardClass} block p-8 text-center text-sm text-muted`}>
			{label}
		</output>
	);
}

export function ErrorState({
	message,
	onRetry,
}: {
	message: string;
	onRetry: () => void;
}) {
	return (
		<div className={`${cardClass} p-6`} role="alert">
			<p className="text-sm text-error">{message}</p>
			<button
				type="button"
				onClick={onRetry}
				className={buttonVariants({ variant: "secondary", className: "mt-3" })}
			>
				Retry
			</button>
		</div>
	);
}

/** Coloured notice used for suspended, unavailable, dismissed and resolved states. */
export function Notice({
	tone,
	title,
	children,
}: {
	tone: "warning" | "info" | "success";
	title: string;
	children: ReactNode;
}) {
	const tones = {
		warning: "border-warning/20 bg-warning-subtle text-warning",
		info: "border-info/20 bg-info-subtle text-info",
		success: "border-success/20 bg-success-subtle text-success",
	} as const;
	return (
		<output className={`block rounded-xl border px-3.5 py-3 ${tones[tone]}`}>
			<p className="text-xs font-semibold">{title}</p>
			<p className="mt-1 text-xs">{children}</p>
		</output>
	);
}

export function ActionButton({
	tone,
	className = "",
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
	tone: "primary" | "danger" | "outline";
}) {
	const variants = {
		primary: "primary",
		danger: "danger",
		outline: "secondary",
	} as const;
	return (
		<button
			type="button"
			className={buttonVariants({ variant: variants[tone], className })}
			{...props}
		/>
	);
}
