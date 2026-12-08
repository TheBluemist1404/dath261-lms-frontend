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
	neutral: "bg-surface text-ink",
	primary: "bg-yellow text-ink",
	success: "bg-mint text-ink",
	warning: "bg-primary-subtle text-ink",
	error: "bg-coral text-ink",
	info: "bg-lilac text-ink",
	accent: "bg-sky text-ink",
};

export function badgeVariants(tone: BadgeTone = "neutral", className = "") {
	return twMerge(
		"inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink px-2.5 py-px text-xs font-bold leading-5",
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
