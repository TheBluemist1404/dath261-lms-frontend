import { twMerge } from "tailwind-merge";

/** Classes for one tab in an underlined tab bar; pair with tabListClass. */
export function tabClass(active: boolean, className = "") {
	return twMerge(
		"inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border-2 px-4 text-sm font-bold transition-[transform,box-shadow]",
		active
			? "border-ink bg-yellow text-ink shadow-[3px_3px_0_var(--color-ink)]"
			: "border-transparent text-muted hover:border-ink hover:bg-surface hover:text-ink",
		className,
	);
}

export const tabListClass = "flex gap-6 overflow-x-auto border-b-2 border-ink";

/** Classes for one option in a pill segmented control (filters). */
export function segmentClass(active: boolean, className = "") {
	return twMerge(
		"inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-bold transition-colors",
		active ? "bg-ink text-white" : "text-ink hover:bg-yellow/50",
		className,
	);
}

export const segmentListClass =
	"inline-flex flex-wrap gap-1 rounded-xl border-2 border-ink bg-surface p-1 shadow-[3px_3px_0_var(--color-ink)]";
