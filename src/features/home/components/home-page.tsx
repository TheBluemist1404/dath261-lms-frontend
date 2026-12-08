import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover } from "@/components/ui/course-cover";
import { Icon, type IconName } from "@/components/ui/icon";
import { Contact } from "./contact";
import { CoursePreview } from "./course-preview";
import { Testimonials } from "./testimonials";

const features: { icon: IconName; title: string; body: string }[] = [
	{
		icon: "book",
		title: "Guided courses",
		body: "Follow structured lessons from your lecturers, in order, and pick up where you left off.",
	},
	{
		icon: "workspace",
		title: "A workspace that is yours",
		body: "Keep notes next to the course and reference the exact lesson they came from.",
	},
	{
		icon: "users",
		title: "Study together, live",
		body: "Invite classmates to a workspace and edit the same page at the same time.",
	},
];

export function HomePage() {
	return (
		<div className="mx-auto flex w-full max-w-6xl flex-col gap-16">
			<section
				aria-labelledby="landing-title"
				className="relative grid items-center gap-10 overflow-hidden rounded-3xl border border-border bg-surface px-6 py-12 shadow-card sm:px-12 sm:py-16 md:grid-cols-[1.1fr_1fr]"
			>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-border-strong)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_left,black,transparent_70%)]"
				/>
				<div className="relative">
					<p className="eyebrow">Learn · Connect · Make it yours</p>
					<h1
						id="landing-title"
						className="mt-4 max-w-xl font-heading text-4xl leading-[1.05] font-bold sm:text-6xl"
					>
						Build knowledge that stays with you.
					</h1>
					<p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
						Discover a course. Connect it to your notes. Build understanding
						together.
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<Link
							to="/register"
							className={buttonVariants({ variant: "primary", size: "lg" })}
						>
							Get started
						</Link>
						<Link
							to="/login"
							className={buttonVariants({ variant: "secondary", size: "lg" })}
						>
							Log in
						</Link>
					</div>
				</div>
				<HeroIllustration />
			</section>

			<section aria-labelledby="features-title">
				<h2 id="features-title" className="font-heading text-2xl font-bold">
					Everything for a course, in one place
				</h2>
				<ul className="mt-6 grid gap-4 md:grid-cols-3">
					{features.map((feature) => (
						<li key={feature.title} className="card p-6">
							<span className="flex size-11 items-center justify-center rounded-xl bg-primary-subtle text-primary">
								<Icon name={feature.icon} />
							</span>
							<h3 className="mt-4 font-heading text-lg font-bold">
								{feature.title}
							</h3>
							<p className="mt-2 text-sm leading-6 text-muted">
								{feature.body}
							</p>
						</li>
					))}
				</ul>
			</section>

			<CoursePreview />
			<Testimonials />
			<Contact />
			<footer className="flex flex-col gap-1 border-t border-border pt-6 pb-2 text-sm text-muted sm:flex-row sm:justify-between">
				<span>
					Nodus · Guided learning. Personal knowledge. Built together.
				</span>
				<span>© {new Date().getFullYear()} Nodus. All rights reserved.</span>
			</footer>
		</div>
	);
}

function HeroIllustration() {
	return (
		<div aria-hidden="true" className="relative hidden h-72 md:block">
			<div className="card absolute top-4 left-0 w-60 rotate-[-3deg] p-3 shadow-raised">
				<CourseCover
					seed="hero-algorithms"
					label="AL"
					className="aspect-[16/9]"
				/>
				<p className="mt-3 px-1 font-heading text-sm font-bold">
					Graph search lecture
				</p>
				<div className="mx-1 mt-2 h-1.5 rounded-full bg-subtle">
					<div className="h-full w-2/3 rounded-full bg-primary" />
				</div>
			</div>
			<div className="card absolute top-20 right-0 w-64 rotate-[2deg] p-4 shadow-raised">
				<p className="eyebrow text-muted">My notes</p>
				<p className="mt-2 font-heading text-base font-bold">Exam prep</p>
				<div className="mt-3 space-y-1.5">
					<div className="h-2 w-full rounded-full bg-subtle" />
					<div className="h-2 w-5/6 rounded-full bg-subtle" />
					<div className="h-2 w-2/3 rounded-full bg-subtle" />
				</div>
				<div className="mt-4 flex items-center gap-2 rounded-lg bg-primary-subtle px-2.5 py-2 text-xs font-semibold text-primary">
					<Icon name="play" className="size-3.5" />
					Linked to lesson · 1:35
				</div>
			</div>
			<div className="absolute bottom-0 left-16 flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold shadow-raised">
				<span className="size-2 rounded-full bg-success" />2 people editing
			</div>
		</div>
	);
}
