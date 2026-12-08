import type { UserRole } from "@/stores/auth.store";

interface BrandProps {
	audience?: UserRole;
	compact?: boolean;
	className?: string;
}

const audienceLabels: Record<UserRole, string> = {
	student: "for Students",
	lecturer: "for Lecturers",
	admin: "Administration",
};

export function Brand({ audience, compact = false, className }: BrandProps) {
	const subtitle = audience ? audienceLabels[audience] : undefined;

	return (
		<span
			className={`inline-flex shrink-0 items-center gap-3 ${className ?? ""}`}
		>
			<svg
				aria-hidden="true"
				focusable="false"
				viewBox="0 0 44 44"
				className="size-11 shrink-0"
			>
				<rect x="4" y="4" width="38" height="38" rx="10" fill="#121212" />
				<rect
					x="1.25"
					y="1.25"
					width="37.5"
					height="37.5"
					rx="9"
					fill="#ffd23f"
					stroke="#121212"
					strokeWidth="2.5"
				/>
				<path
					d="M12 28V12L28 28V12"
					fill="none"
					stroke="#121212"
					strokeWidth="3.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
			<span className={compact ? "sr-only" : "flex flex-col gap-0.5"}>
				<span
					className={`font-heading text-[22px] leading-6 font-bold tracking-tight text-ink`}
				>
					Nodus
				</span>
				{subtitle && (
					<span className={`text-xs leading-4 font-medium text-muted`}>
						{subtitle}
					</span>
				)}
			</span>
		</span>
	);
}
