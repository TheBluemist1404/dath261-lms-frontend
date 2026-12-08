import { twMerge } from "tailwind-merge";

/** Classes for one tab in an underlined tab bar; pair with tabListClass. */
export function tabClass(active: boolean, className = "") {
	return twMerge(
		"relative inline-flex min-h-11 shrink-0 items-center gap-2 px-1 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full",
		active
			? "text-primary after:bg-primary"
			: "text-muted after:bg-transparent hover:text-ink",
		className,
	);
}

export const tabListClass = "flex gap-6 overflow-x-auto border-b border-border";

/** Classes for one option in a pill segmented control (filters). */
export function segmentClass(active: boolean, className = "") {
	return twMerge(
		"inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors",
		active
			? "bg-surface text-ink shadow-card ring-1 ring-border"
			: "text-muted hover:text-ink",
		className,
	);
}

export const segmentListClass =
	"inline-flex flex-wrap gap-1 rounded-xl bg-subtle p-1";
