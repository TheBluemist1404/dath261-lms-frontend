import { Link } from "@tanstack/react-router";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { Brand } from "./brand";
import { GuestHeader } from "./guest-header";

interface HeaderProps {
	/** Opens the phone navigation drawer. */
	onOpenMenu?: () => void;
}

export default function Header({ onOpenMenu }: HeaderProps) {
	const { user, status } = useAuth();

	if (status === "unauthenticated") return <GuestHeader />;

	return (
		<header className="relative z-20 flex h-20 items-center justify-between gap-3 px-4 text-ink sm:px-8">
			<div className="flex items-center gap-2">
				{user ? (
					<button
						type="button"
						onClick={onOpenMenu}
						aria-label="Open navigation"
						className="flex size-11 items-center justify-center rounded-lg border-2 border-ink bg-yellow text-ink shadow-[3px_3px_0_var(--color-ink)] lg:hidden"
					>
						<Icon name="menu" className="size-5" />
					</button>
				) : (
					// The phone drawer already carries the logo, so the header only
					// shows it while there is no menu button (e.g. auth still loading).
					<Link to="/" aria-label="Nodus home" className="rounded-lg lg:hidden">
						<Brand compact />
					</Link>
				)}
			</div>
			<div className="flex items-center gap-3">
				{user ? (
					<>
						<NotificationBell />
						<Link
							to="/profile"
							aria-label={
								user?.name ? `Profile for ${user.name}` : "Your profile"
							}
							className="flex items-center gap-2 rounded-full border-2 border-ink bg-white p-0.5 shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-px sm:py-1 sm:pr-4 sm:pl-1"
						>
							<Avatar name={user.name} />
							<span className="hidden text-sm font-bold text-ink sm:inline">
								{user.name?.split(/\s+/)[0] || "Account"}
							</span>
						</Link>
					</>
				) : null}
			</div>
		</header>
	);
}
