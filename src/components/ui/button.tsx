import type { ButtonHTMLAttributes, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type ButtonVariant =
	| "primary"
	| "secondary"
	| "outline"
	| "ghost"
	| "danger"
	| "danger-ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
	primary:
		"bg-primary text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(15_118_110/0.3)] hover:bg-primary-hover",
	secondary:
		"border border-border-strong bg-surface text-ink shadow-card hover:border-primary/40 hover:bg-primary-subtle/40",
	outline:
		"border border-border-strong bg-transparent text-ink hover:bg-surface",
	ghost: "text-primary hover:bg-primary-subtle",
	danger: "bg-error text-white shadow-card hover:bg-error/90",
	"danger-ghost": "text-error hover:bg-error-subtle",
};

const sizes: Record<ButtonSize, string> = {
	sm: "min-h-8 rounded-lg px-3 py-1 text-xs",
	md: "min-h-10 rounded-lg px-4 py-2 text-sm",
	lg: "min-h-12 rounded-xl px-6 py-3 text-base",
};

export interface ButtonVariantProps {
	variant?: ButtonVariant;
	size?: ButtonSize;
	className?: string;
}

export function buttonVariants({
	variant = "primary",
	size = "md",
	className = "",
}: ButtonVariantProps = {}): string {
	return twMerge(
		"inline-flex shrink-0 items-center justify-center gap-2 font-semibold transition-[background-color,border-color,box-shadow,color] disabled:cursor-not-allowed disabled:opacity-50",
		sizes[size],
		variants[variant],
		className,
	);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	loading?: boolean;
	loadingText?: ReactNode;
}

export function Button({
	variant = "primary",
	size = "md",
	type = "button",
	loading = false,
	loadingText,
	disabled,
	className = "",
	children,
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			disabled={disabled || loading}
			aria-busy={loading ? "true" : undefined}
			className={buttonVariants({ variant, size, className })}
			{...props}
		>
			{loading ? (
				<>
					<span
						aria-hidden="true"
						className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
					/>
					{loadingText ?? children}
				</>
			) : (
				children
			)}
		</button>
	);
}
