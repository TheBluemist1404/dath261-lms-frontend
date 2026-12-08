import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { useAuthStore } from "@/stores/auth.store";

export const Route = createFileRoute("/_layout")({
	component: RouteComponent,
});

function RouteComponent() {
	const signedIn = useAuthStore((state) => Boolean(state.user?.role));
	const [menuOpen, setMenuOpen] = useState(false);
	const pathname = useLocation({ select: (location) => location.pathname });

	// Close the phone menu after any navigation.
	useEffect(() => {
		if (pathname) setMenuOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!menuOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setMenuOpen(false);
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [menuOpen]);

	return (
		<div className="min-h-dvh bg-canvas text-ink">
			<Sidebar />
			{menuOpen ? (
				<div
					className="fixed inset-0 z-40 flex lg:hidden"
					role="dialog"
					aria-modal="true"
					aria-label="Navigation"
				>
					<Sidebar variant="drawer" onNavigate={() => setMenuOpen(false)} />
					<button
						type="button"
						aria-label="Close navigation"
						onClick={() => setMenuOpen(false)}
						className="flex-1 bg-ink/40 backdrop-blur-[2px]"
					/>
				</div>
			) : null}
			<div className={signedIn ? "lg:pl-64" : undefined}>
				<Header onOpenMenu={() => setMenuOpen(true)} />
				<main className="mx-auto w-full max-w-[1400px] min-w-0 px-4 py-8 sm:px-8 lg:py-10">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
