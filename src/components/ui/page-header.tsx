import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Icon } from "./icon";

export interface PageHeaderProps {
	title: ReactNode;
	eyebrow?: ReactNode;
	description?: ReactNode;
	/** Buttons or links shown at the end of the header row. */
	actions?: ReactNode;
	/** A "back to" link shown above the title. */
	back?: { label: string } & Pick<LinkProps, "to" | "params" | "search">;
	className?: string;
	titleId?: string;
}

/** The title block at the top of every signed-in page. */
export function PageHeader({
	title,
	eyebrow,
	description,
	actions,
	back,
	className,
	titleId,
}: PageHeaderProps) {
	return (
		<header
			className={twMerge(
				"flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
				className,
			)}
		>
			<div className="min-w-0 space-y-2">
				{back ? (
					<Link
						to={back.to}
						params={back.params}
						search={back.search}
						className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-muted transition-colors hover:text-primary"
					>
						<Icon name="arrowLeft" className="size-4" />
						{back.label}
					</Link>
				) : null}
				{eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
				<h1
					id={titleId}
					className="font-heading text-3xl font-bold leading-tight text-ink sm:text-[2rem]"
				>
					{title}
				</h1>
				{description ? (
					<p className="max-w-2xl text-sm leading-6 text-muted sm:text-base">
						{description}
					</p>
				) : null}
			</div>
			{actions ? (
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{actions}
				</div>
			) : null}
		</header>
	);
}
