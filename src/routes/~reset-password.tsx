import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { requireGuest } from "@/features/auth/routing/guards";

export const Route = createFileRoute("/reset-password")({
	validateSearch: (search: Record<string, unknown>): { token?: string } => ({
		token:
			typeof search.token === "string" && search.token.length > 0
				? search.token
				: undefined,
	}),
	beforeLoad: ({ context }) => {
		requireGuest({ context });
	},
	component: ResetPasswordComponent,
});

function ResetPasswordComponent() {
	const search = Route.useSearch();
	return <ResetPasswordForm token={search.token} />;
}
