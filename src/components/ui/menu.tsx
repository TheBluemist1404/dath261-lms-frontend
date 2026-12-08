import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { Icon } from "./icon";

export interface MenuItem {
	label: string;
	onSelect: () => void;
	tone?: "default" | "danger";
	disabled?: boolean;
}

export interface MenuProps {
	/** Accessible name of the trigger button, e.g. "More page actions". */
	label: string;
	items: MenuItem[];
	/** Custom trigger content; defaults to a "more" icon. */
	trigger?: ReactNode;
	triggerClassName?: string;
	align?: "start" | "end";
}

/** A small dropdown of secondary actions behind one trigger button. */
export function Menu({
	label,
	items,
	trigger,
	triggerClassName,
	align = "end",
}: MenuProps) {
	const [open, setOpen] = useState(false);
	const menuId = useId();
	const rootRef = useRef<HTMLDivElement>(null);
	const listRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		listRef.current
			?.querySelector<HTMLButtonElement>("button:not(:disabled)")
			?.focus();
		const onPointerDown = (event: MouseEvent) => {
			if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
			if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
			const buttons = [
				...(listRef.current?.querySelectorAll<HTMLButtonElement>(
					"button:not(:disabled)",
				) ?? []),
			];
			const index = buttons.indexOf(
				document.activeElement as HTMLButtonElement,
			);
			const next =
				event.key === "ArrowDown"
					? (index + 1) % buttons.length
					: (index - 1 + buttons.length) % buttons.length;
			buttons[next]?.focus();
			event.preventDefault();
		};
		document.addEventListener("mousedown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("mousedown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	return (
		<div ref={rootRef} className="relative inline-flex">
			<button
				type="button"
				aria-label={label}
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? menuId : undefined}
				onClick={() => setOpen((value) => !value)}
				className={twMerge(
					"inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border-2 border-ink bg-surface px-2.5 text-sm font-bold text-ink shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
					triggerClassName,
				)}
			>
				{trigger ?? <Icon name="moreHorizontal" className="size-5" />}
			</button>
			{open ? (
				<div
					ref={listRef}
					id={menuId}
					role="menu"
					aria-label={label}
					className={twMerge(
						"absolute top-full z-30 mt-2 min-w-48 rounded-xl border-2 border-ink bg-surface p-1.5 shadow-popover",
						align === "end" ? "right-0" : "left-0",
					)}
				>
					{items.map((item) => (
						<button
							key={item.label}
							type="button"
							role="menuitem"
							disabled={item.disabled}
							onClick={() => {
								setOpen(false);
								item.onSelect();
							}}
							className={twMerge(
								"flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
								item.tone === "danger"
									? "text-error hover:bg-coral hover:text-ink focus-visible:bg-coral"
									: "text-ink hover:bg-yellow focus-visible:bg-yellow",
							)}
						>
							{item.label}
						</button>
					))}
				</div>
			) : null}
		</div>
	);
}
