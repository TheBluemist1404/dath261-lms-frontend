import { twMerge } from "tailwind-merge";

const tones = [1, 2, 3, 4] as const;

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
	/** Usually the course id or title; the same seed always draws the same cover. */
	seed: string;
	/** Short label drawn on the cover, e.g. the course title's initials. */
	label?: string;
	className?: string;
}

/** A generated pattern tile that gives each course a stable visual identity. */
export function CourseCover({ seed, label, className }: CourseCoverProps) {
	const hash = hashOf(seed);
	const tone = tones[hash % tones.length];
	const variant = (hash >>> 8) % 3;
	const bg = `var(--color-cover-${tone})`;
	const ink = `var(--color-cover-${tone}-ink)`;

	return (
		<div
			aria-hidden="true"
			className={twMerge(
				"relative overflow-hidden rounded-xl",
				className ?? "aspect-[16/7]",
			)}
			style={{ backgroundColor: bg }}
		>
			<svg
				className="absolute inset-0 size-full"
				viewBox="0 0 320 140"
				preserveAspectRatio="xMidYMid slice"
				role="presentation"
			>
				{variant === 0 ? (
					<g fill="none" stroke={ink} strokeWidth="2" opacity="0.55">
						<circle cx="250" cy="30" r="60" />
						<circle cx="250" cy="30" r="90" />
						<circle cx="250" cy="30" r="120" />
					</g>
				) : variant === 1 ? (
					<g fill={ink} opacity="0.5">
						{Array.from({ length: 6 * 14 }, (_, i) => (
							<circle
								// biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
								key={i}
								cx={170 + (i % 14) * 12}
								cy={14 + Math.floor(i / 14) * 22}
								r="2.2"
							/>
						))}
					</g>
				) : (
					<g fill="none" stroke={ink} strokeWidth="2" opacity="0.55">
						<path d="M140 140 L230 20 L320 140" />
						<path d="M180 140 L250 50 L320 140" />
						<path d="M220 140 L270 80 L320 140" />
					</g>
				)}
			</svg>
			{label ? (
				<span
					className="absolute bottom-3 left-4 font-heading text-2xl font-bold"
					style={{ color: ink }}
				>
					{label}
				</span>
			) : null}
		</div>
	);
}

export function courseInitials(title: string): string {
	return title
		.split(/\s+/)
		.filter((word) => /^[A-Za-z0-9]/.test(word))
		.map((word) => word[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();
}
