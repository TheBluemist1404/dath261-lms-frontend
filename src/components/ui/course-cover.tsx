import { twMerge } from "tailwind-merge";

const tones = [1, 2, 3, 4, 5] as const;

function hashOf(seed: string): number {
	// FNV-1a, so similar ids (seed-course-a, seed-course-b) still spread out.
	let hash = 0x811c9dc5;
	for (const char of seed) {
		hash ^= char.charCodeAt(0);
		hash = Math.imul(hash, 0x01000193);
	}
	return hash >>> 0;
}

export interface CourseCoverProps {
	/** Usually the course id; the same seed always draws the same cover. */
	seed: string;
	/** Short label on the cover's tile, e.g. the course title's initials. */
	label?: string;
	className?: string;
}

/** A flat colour block with a simple shape and an initials tile. */
export function CourseCover({ seed, label, className }: CourseCoverProps) {
	const hash = hashOf(seed);
	const tone = tones[hash % tones.length];
	const variant = (hash >>> 8) % 3;

	return (
		<div
			aria-hidden="true"
			className={twMerge(
				"relative overflow-hidden rounded-lg border-2 border-ink",
				className ?? "aspect-[16/7]",
			)}
			style={{ backgroundColor: `var(--color-cover-${tone})` }}
		>
			<svg
				className="absolute inset-0 size-full"
				viewBox="0 0 320 140"
				preserveAspectRatio="xMaxYMid slice"
				role="presentation"
			>
				<g fill="none" stroke="#121212" strokeWidth="2.5">
					{variant === 0 ? (
						<>
							<circle cx="262" cy="40" r="44" fill="#fff" />
							<circle cx="262" cy="40" r="18" fill="#121212" />
						</>
					) : variant === 1 ? (
						<>
							<rect
								x="214"
								y="18"
								width="72"
								height="72"
								rx="10"
								fill="#fff"
								transform="rotate(12 250 54)"
							/>
							<path d="M200 118 L240 98 L280 118 L320 98" />
						</>
					) : (
						<>
							<path d="M196 112 L256 20 L316 112 Z" fill="#fff" />
							<circle cx="256" cy="80" r="10" fill="#121212" />
						</>
					)}
				</g>
			</svg>
			{label ? (
				<span className="absolute bottom-3 left-3 flex size-12 items-center justify-center rounded-lg border-2 border-ink bg-white font-heading text-lg font-bold text-ink shadow-[3px_3px_0_var(--color-ink)]">
					{label}
				</span>
			) : null}
		</div>
	);
}

export function courseInitials(title: string): string {
	const words = title
		.split(/\s+/)
		.filter((word) => /^[\p{L}\p{N}]/u.test(word));
	const letters =
		words.length === 1
			? words[0].slice(0, 2)
			: words.map((word) => word[0]).join("");
	return letters.slice(0, 2).toUpperCase();
}
