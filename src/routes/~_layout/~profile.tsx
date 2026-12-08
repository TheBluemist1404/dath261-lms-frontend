import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/features/auth/routing/guards";
import { ProfilePage } from "@/features/profile/components/profile-page";

export const Route = createFileRoute("/_layout/profile")({
	beforeLoad: requireAuth,
	component: ProfilePage,
});
