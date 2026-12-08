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

const pressable =
	"border-2 border-ink shadow-[3px_3px_0_var(--color-ink)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-ink)] disabled:translate-0 disabled:shadow-none";

const variants: Record<ButtonVariant, string> = {
	primary: `${pressable} bg-ink text-white`,
	secondary: `${pressable} bg-surface text-ink`,
	outline: `${pressable} bg-transparent text-ink`,
	ghost: "text-ink underline-offset-4 hover:bg-yellow/40 hover:underline",
	danger: `${pressable} bg-coral text-ink`,
	"danger-ghost": "text-error underline-offset-4 hover:bg-error-subtle",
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
		"inline-flex shrink-0 items-center justify-center gap-2 font-bold transition-[transform,box-shadow,background-color] disabled:cursor-not-allowed disabled:opacity-50",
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
