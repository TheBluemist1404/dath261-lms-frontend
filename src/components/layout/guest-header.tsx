import { Link, type LinkProps } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { Brand } from "./brand";

type Tab = { label: string } & Pick<LinkProps, "to" | "hash">;

const tabs: Tab[] = [
	{ label: "Home", to: "/" },
	{ label: "Catalog", to: "/catalog" },
	{ label: "Testimonials", to: "/", hash: "testimonials" },
	{ label: "Contact", to: "/", hash: "contact" },
];

export function GuestHeader() {
	return (
		<header className="sticky top-0 z-20 grid grid-cols-[1fr_auto] items-center border-b-[2.5px] border-ink bg-surface px-5 text-ink sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
			<Link
				to="/"
				aria-label="Nodus home"
				className="flex h-16 items-center justify-self-start rounded-lg"
			>
				<Brand />
			</Link>
			<nav
				aria-label="Site"
				className="col-span-2 -mx-5 flex overflow-x-auto border-t-2 border-ink px-2 sm:-mx-8 sm:px-5 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:border-0 lg:px-0"
			>
				{tabs.map((tab) => (
					<Link
						key={tab.label}
						to={tab.to}
						hash={tab.hash}
						activeOptions={{
							exact: true,
							includeHash: true,
							includeSearch: false,
						}}
						activeProps={{ "aria-current": "page" }}
						className="group flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-ink transition-colors"
					>
						<span className="relative py-1 after:absolute after:inset-x-1/2 after:-bottom-0.5 after:h-1 after:rounded-full after:bg-ink after:transition-[left,right] after:duration-200 after:ease-out group-hover:after:inset-x-0 group-focus-visible:after:inset-x-0 group-data-[status=active]:after:inset-x-0">
							{tab.label}
						</span>
					</Link>
				))}
			</nav>
			<div className="col-start-2 row-start-1 flex items-center justify-end gap-2 lg:col-start-3">
				<Link to="/login" className={buttonVariants({ variant: "secondary" })}>
					Log in
				</Link>
				<Link to="/register" className={buttonVariants({ variant: "primary" })}>
					Get started
				</Link>
			</div>
		</header>
	);
}
