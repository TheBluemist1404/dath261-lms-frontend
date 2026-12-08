import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Icon, type IconName } from "./icon";

export interface EmptyStateProps {
	title: ReactNode;
	description?: ReactNode;
	icon?: IconName;
	action?: ReactNode;
	className?: string;
}

/** A centred placeholder for lists and panels with nothing to show yet. */
export function EmptyState({
	title,
	description,
	icon = "sparkles",
	action,
	className,
}: EmptyStateProps) {
	return (
		<div
			className={twMerge(
				"flex flex-col items-center justify-center gap-3 rounded-2xl border-[2.5px] border-dashed border-ink bg-surface px-6 py-10 text-center",
				className,
			)}
		>
			<span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-yellow text-ink shadow-[3px_3px_0_var(--color-ink)]">
				<Icon name={icon} className="size-5" />
			</span>
			<div className="space-y-1">
				<p className="font-heading text-base font-bold text-ink">{title}</p>
				{description ? (
					<p className="mx-auto max-w-md text-sm leading-6 text-muted">
						{description}
					</p>
				) : null}
			</div>
			{action ? <div className="mt-1">{action}</div> : null}
		</div>
	);
}
