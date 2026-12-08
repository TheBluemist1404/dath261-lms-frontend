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
	"flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors";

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
					? "fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-rail-border bg-rail text-rail-text lg:flex"
					: "flex h-full w-72 max-w-[85vw] flex-col bg-rail text-rail-text"
			}
		>
			<Link
				to="/"
				aria-label="Nodus home"
				onClick={onNavigate}
				className="mx-3 mt-4 mb-6 flex h-12 items-center rounded-lg px-2"
			>
				<Brand audience={role} tone="inverse" />
			</Link>
			<p className="mb-2 px-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-rail-text">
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
									className={`${itemClass} ${isActive ? "bg-rail-active text-rail-active-text shadow-card" : "hover:bg-rail-hover hover:text-rail-strong"}`}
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
							className={`${itemClass} cursor-default opacity-50`}
						>
							<Icon name={item.icon} className="size-5" />
							{item.label}
							<span className="ml-auto rounded-full bg-rail-hover px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
								Soon
							</span>
						</span>
					),
				)}
			</nav>
			<div className="m-3 flex items-center gap-3 rounded-xl border border-rail-border bg-rail-card p-3">
				<Avatar name={user?.name} />
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-semibold text-rail-strong">
						{user?.name || roleLabels[role]}
					</p>
					<p className="truncate text-xs text-rail-text">{user?.email}</p>
				</div>
				<button
					type="button"
					onClick={() => logout()}
					aria-label="Sign out"
					title="Sign out"
					className="flex size-9 shrink-0 items-center justify-center rounded-lg text-rail-text transition-colors hover:bg-rail-hover hover:text-rail-strong"
				>
					<Icon name="logOut" className="size-5" />
				</button>
			</div>
		</aside>
	);
}

export { Sidebar };
