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
		<header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-canvas/85 px-4 text-ink backdrop-blur-md sm:px-8">
			<div className="flex items-center gap-2">
				{user ? (
					<button
						type="button"
						onClick={onOpenMenu}
						aria-label="Open navigation"
						className="flex size-10 items-center justify-center rounded-lg text-ink hover:bg-subtle lg:hidden"
					>
						<Icon name="menu" className="size-5" />
					</button>
				) : null}
				<Link to="/" aria-label="Nodus home" className="rounded-lg lg:hidden">
					<Brand compact />
				</Link>
			</div>
			<div className="flex items-center gap-1.5">
				{user ? (
					<>
						<NotificationBell />
						{/* Use the homepage until the profile route is implemented. */}
						<Link
							to="/"
							aria-label={
								user?.name ? `Profile for ${user.name}` : "User Profile"
							}
							className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-subtle sm:rounded-xl sm:py-1 sm:pr-3 sm:pl-1"
						>
							<Avatar name={user.name} />
							<span className="hidden text-sm font-semibold text-ink sm:inline">
								{user.name?.split(/\s+/)[0] || "Account"}
							</span>
						</Link>
					</>
				) : null}
			</div>
		</header>
	);
}
