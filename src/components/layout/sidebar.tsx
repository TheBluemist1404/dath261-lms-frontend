import { Link } from "@tanstack/react-router";
import { Avatar } from "@/components/ui/avatar";
import { Icon, type IconName } from "@/components/ui/icon";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { UserRole } from "@/stores/auth.store";
import { Brand } from "./brand";

type MenuItem = {
	label: string;
	icon: IconName;
	to?:
		| "/dashboard"
		| "/my-courses"
		| "/catalog"
		| "/workspace"
		| "/instructor/courses"
		| "/admin"
		| "/admin/users"
		| "/admin/courses"
		| "/admin/reports"
		| "/admin/audit-log"
		| "/notifications";
};

const menus: Record<UserRole, MenuItem[]> = {
	student: [
		{ label: "Dashboard", icon: "dashboard", to: "/dashboard" },
		{ label: "My Courses", icon: "courses", to: "/my-courses" },
		{ label: "Catalog", icon: "book", to: "/catalog" },
		{ label: "Workspaces", icon: "workspace", to: "/workspace" },
		{ label: "Calendar", icon: "calendar" },
		{ label: "Notifications", icon: "bell", to: "/notifications" },
	],
	lecturer: [
		{ label: "My Courses", icon: "courses", to: "/instructor/courses" },
		{ label: "Workspaces", icon: "workspace", to: "/workspace" },
		{ label: "Calendar", icon: "calendar" },
		{ label: "Notifications", icon: "bell", to: "/notifications" },
	],
	admin: [
		{ label: "Overview", icon: "dashboard", to: "/admin" },
		{ label: "Users", icon: "users", to: "/admin/users" },
		{ label: "Courses", icon: "courses", to: "/admin/courses" },
		{ label: "Reports", icon: "reports", to: "/admin/reports" },
		{ label: "Audit log", icon: "history", to: "/admin/audit-log" },
	],
};

const roleLabels: Record<UserRole, string> = {
	student: "Student",
	lecturer: "Lecturer",
	admin: "Administrator",
};

const nestedSections = new Set<MenuItem["to"]>([
	"/workspace",
	"/admin/reports",
	"/instructor/courses",
]);

const itemClass =
	"flex min-h-11 items-center gap-3 rounded-lg border-2 px-3 text-[15px] font-medium transition-[transform,box-shadow,background-color]";

interface SidebarProps {
	/** "rail" is the fixed desktop sidebar; "drawer" is the phone menu. */
	variant?: "rail" | "drawer";
	/** Called after a navigation link is followed (closes the drawer). */
	onNavigate?: () => void;
}

export default function Sidebar({
	variant = "rail",
	onNavigate,
}: SidebarProps) {
	const { user, logout } = useAuth();
	const role = user?.role;
	if (!role) return null;
	const items = menus[role];

	return (
		<aside
			className={
				variant === "rail"
					? "card fixed top-4 bottom-4 left-4 z-30 hidden w-60 flex-col overflow-hidden text-rail-text lg:flex"
					: "flex h-full w-72 max-w-[85vw] flex-col border-r-[2.5px] border-ink bg-rail text-rail-text"
			}
		>
			<Link
				to="/"
				aria-label="Nodus home"
				onClick={onNavigate}
				className="mx-3 mt-4 mb-4 flex h-12 items-center rounded-lg px-1"
			>
				<Brand audience={role} />
			</Link>
			<p className="mb-2 px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
				{roleLabels[role]}
			</p>
			<nav
				aria-label="Primary navigation"
				className="flex flex-1 flex-col gap-1 overflow-y-auto px-3"
			>
				{items.map((item) =>
					item.to ? (
						<Link
							key={item.label}
							to={item.to}
							onClick={onNavigate}
							activeOptions={{ exact: !nestedSections.has(item.to) }}
							activeProps={{ "aria-current": "page" }}
							className="rounded-lg"
						>
							{({ isActive }) => (
								<span
									className={`${itemClass} ${isActive ? "border-ink bg-yellow font-bold text-ink shadow-[3px_3px_0_var(--color-ink)]" : "border-transparent hover:border-ink hover:bg-rail-hover"}`}
								>
									<Icon
										name={item.icon}
										className={`size-5 ${isActive ? "text-rail-accent" : ""}`}
									/>
									{item.label}
								</span>
							)}
						</Link>
					) : (
						<span
							key={item.label}
							aria-disabled="true"
							className={`${itemClass} cursor-default border-transparent opacity-50`}
						>
							<Icon name={item.icon} className="size-5" />
							{item.label}
							<span className="ml-auto rounded-full border-2 border-ink px-2 text-[10px] font-bold uppercase tracking-wide">
								Soon
							</span>
						</span>
					),
				)}
			</nav>
			<div className="m-3 flex items-center gap-3 rounded-xl border-2 border-ink bg-lilac p-3">
				<Link
					to="/profile"
					onClick={onNavigate}
					aria-label="Your profile"
					title="Your profile"
					className="-m-1 flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 hover:bg-white/60"
				>
					<Avatar name={user?.name} />
					<div className="min-w-0 flex-1">
						<p className="truncate text-sm font-semibold text-rail-strong">
							{user?.name || roleLabels[role]}
						</p>
						<p className="truncate text-xs text-ink/80">{roleLabels[role]}</p>
					</div>
				</Link>
				<button
					type="button"
					onClick={() => logout()}
					aria-label="Sign out"
					title="Sign out"
					className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-transparent text-ink transition-colors hover:border-ink hover:bg-white"
				>
					<Icon name="logOut" className="size-5" />
				</button>
			</div>
		</aside>
	);
}

export { Sidebar };
