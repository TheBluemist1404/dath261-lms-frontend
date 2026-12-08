import { twMerge } from "tailwind-merge";

const palette = [
	"bg-yellow text-ink",
	"bg-lilac text-ink",
	"bg-mint text-ink",
	"bg-sky text-ink",
	"bg-coral text-ink",
];

export function initialsOf(name?: string | null): string {
	return (name ?? "")
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();
}

/** Picks a stable colour for a name so the same person always looks the same. */
export function avatarTone(seed?: string | null): string {
	let hash = 0;
	for (const char of seed ?? "") hash = (hash * 31 + char.charCodeAt(0)) | 0;
	return palette[Math.abs(hash) % palette.length];
}

export interface AvatarProps {
	name?: string | null;
	size?: "sm" | "md" | "lg";
	className?: string;
}

const sizes = {
	sm: "size-7 text-[11px]",
	md: "size-9 text-xs",
	lg: "size-11 text-sm",
};

export function Avatar({ name, size = "md", className }: AvatarProps) {
	return (
		<span
			aria-hidden="true"
			className={twMerge(
				"inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink font-bold",
				sizes[size],
				avatarTone(name),
				className,
			)}
		>
			{initialsOf(name) || "N"}
		</span>
	);
}
