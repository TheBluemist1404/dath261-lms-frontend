import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { requireGuest } from "@/features/auth/routing/guards";

export const Route = createFileRoute("/forgot-password")({
	validateSearch: (search: Record<string, unknown>): { email?: string } => ({
		email: typeof search.email === "string" ? search.email : undefined,
	}),
	beforeLoad: ({ context }) => {
		requireGuest({ context });
	},
	component: ForgotPasswordComponent,
});

function ForgotPasswordComponent() {
	const search = Route.useSearch();
	return <ForgotPasswordForm initialEmail={search.email} />;
}
