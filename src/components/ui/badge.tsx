import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type BadgeTone =
	| "neutral"
	| "primary"
	| "success"
	| "warning"
	| "error"
	| "info"
	| "accent";

const tones: Record<BadgeTone, string> = {
	neutral: "bg-subtle text-muted ring-border",
	primary: "bg-primary-subtle text-primary ring-primary-soft",
	success: "bg-success-subtle text-success ring-success/15",
	warning: "bg-warning-subtle text-warning ring-warning/15",
	error: "bg-error-subtle text-error ring-error/15",
	info: "bg-info-subtle text-info ring-info/15",
	accent: "bg-accent-subtle text-accent ring-accent/15",
};

export function badgeVariants(tone: BadgeTone = "neutral", className = "") {
	return twMerge(
		"inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 ring-1 ring-inset",
		tones[tone],
		className,
	);
}

export interface BadgeProps {
	tone?: BadgeTone;
	/** Shows a small status dot before the label. */
	dot?: boolean;
	className?: string;
	children: ReactNode;
}

export function Badge({
	tone = "neutral",
	dot = false,
	className,
	children,
}: BadgeProps) {
	return (
		<span className={badgeVariants(tone, className)}>
			{dot ? (
				<span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
			) : null}
			{children}
		</span>
	);
}
