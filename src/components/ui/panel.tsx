import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type PanelTone = "yellow" | "coral" | "lilac" | "mint" | "sky" | "white";

const toneClass: Record<PanelTone, string> = {
	yellow: "bg-yellow",
	coral: "bg-coral",
	lilac: "bg-lilac",
	mint: "bg-mint",
	sky: "bg-sky",
	white: "bg-surface",
};

export interface PanelProps {
	title: ReactNode;
	/** Id for the heading, so the section can be labelled by it. */
	titleId?: string;
	tone?: PanelTone;
	/** Small control shown on the right of the title bar, e.g. a link. */
	action?: ReactNode;
	className?: string;
	bodyClassName?: string;
	children: ReactNode;
	as?: "section" | "div" | "aside";
}

/** A boxed card with a coloured title bar: the base layout block of the app. */
export function Panel({
	title,
	titleId,
	tone = "yellow",
	action,
	className,
	bodyClassName,
	children,
	as: Tag = "section",
}: PanelProps) {
	return (
		<Tag
			aria-labelledby={titleId}
			className={twMerge("card min-w-0 overflow-hidden", className)}
		>
			<div className={`panel-bar ${toneClass[tone]}`}>
				<h2 id={titleId} className="min-w-0 truncate text-ink">
					{title}
				</h2>
				{action}
			</div>
			<div className={twMerge("p-5", bodyClassName)}>{children}</div>
		</Tag>
	);
}

/** Link style for the small action inside a panel title bar. */
export const panelActionClass =
	"inline-flex min-h-8 shrink-0 items-center rounded-md border-2 border-ink bg-surface px-2.5 text-xs font-bold normal-case tracking-normal text-ink hover:bg-ink hover:text-white";
