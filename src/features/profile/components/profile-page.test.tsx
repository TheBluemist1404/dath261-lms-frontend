import { screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	createMockAccessToken,
	MOCK_PASSWORD,
	mockStudent,
	resetMockAuth,
	setMockCurrentUser,
} from "@/mocks/auth.handlers";
import { useAuthStore } from "@/stores/auth.store";
import { signInForTest } from "@/test/auth";
import { server } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/render";
import { ProfilePage } from "./profile-page";

describe("ProfilePage", () => {
	let signOut: () => void;

	beforeEach(() => {
		setMockCurrentUser({ ...mockStudent });
		signOut = signInForTest(mockStudent.id);
	});

	afterEach(() => {
		signOut();
		resetMockAuth();
	});

	it("shows the account summary from GET /users/me", async () => {
		renderWithProviders(<ProfilePage />);

		const account = await screen.findByRole("region", { name: "Account" });
		expect(within(account).getByText("Alex Learner")).toBeInTheDocument();
		expect(within(account).getByText(mockStudent.email)).toBeInTheDocument();
		expect(within(account).getByText("Student")).toBeInTheDocument();
		expect(within(account).getByText("Active")).toBeInTheDocument();
		expect(within(account).getByText("Sep 01, 2026")).toBeInTheDocument();
		expect(screen.getByLabelText("First name")).toHaveValue("Alex");
		expect(screen.getByLabelText("Last name")).toHaveValue("Learner");
	});

	it("saves a new name and shows it in the signed-in user right away", async () => {
		let sent: unknown;
		server.use(
			http.patch("*/api/users/me", async ({ request }) => {
				sent = await request.json();
				return HttpResponse.json({
					id: mockStudent.id,
					email: mockStudent.email,
					role: "STUDENT",
					status: "ACTIVE",
					firstName: "Minh",
					lastName: "Tran Van",
					createdAt: "2026-09-01T03:00:00.000Z",
					updatedAt: "2026-12-08T03:00:00.000Z",
				});
			}),
			http.post("*/api/auth/refresh", () =>
				HttpResponse.json({
					accessToken: createMockAccessToken(
						mockStudent.id,
						"STUDENT",
						mockStudent.email,
						"Minh",
						"Tran Van",
					),
				}),
			),
		);
		const { user } = renderWithProviders(<ProfilePage />);

		const save = await screen.findByRole("button", { name: "Save changes" });
		expect(save).toBeDisabled();

		await user.clear(screen.getByLabelText("First name"));
		await user.type(screen.getByLabelText("First name"), "  Minh ");
		await user.clear(screen.getByLabelText("Last name"));
		await user.type(screen.getByLabelText("Last name"), "Tran Van");
		await user.click(save);

		expect(await screen.findByText("Your name is saved.")).toBeInTheDocument();
		expect(sent).toEqual({ firstName: "Minh", lastName: "Tran Van" });
		await waitFor(() =>
			expect(useAuthStore.getState().user?.name).toBe("Minh Tran Van"),
		);
		expect(
			within(screen.getByRole("region", { name: "Account" })).getByText(
				"Minh Tran Van",
			),
		).toBeInTheDocument();
	});

	it("refuses a blank name without calling the server", async () => {
		let called = false;
		server.use(
			http.patch("*/api/users/me", () => {
				called = true;
				return HttpResponse.json({});
			}),
		);
		const { user } = renderWithProviders(<ProfilePage />);

		await user.clear(await screen.findByLabelText("First name"));
		await user.type(screen.getByLabelText("First name"), "   ");
		await user.click(screen.getByRole("button", { name: "Save changes" }));

		expect(
			await screen.findByText("First name is required."),
		).toBeInTheDocument();
		expect(called).toBe(false);
	});

	it("changes the password and clears the form", async () => {
		const { user } = renderWithProviders(<ProfilePage />);

		await user.type(
			await screen.findByLabelText("Current password"),
			MOCK_PASSWORD,
		);
		await user.type(screen.getByLabelText("New password"), "brand-new-pass");
		await user.type(
			screen.getByLabelText("Confirm new password"),
			"brand-new-pass",
		);
		await user.click(screen.getByRole("button", { name: "Change password" }));

		expect(
			await screen.findByText(
				"Password changed. Other devices have been signed out.",
			),
		).toBeInTheDocument();
		expect(screen.getByLabelText("Current password")).toHaveValue("");
		expect(useAuthStore.getState().status).toBe("authenticated");
	});

	it("shows the server message for a wrong current password", async () => {
		const { user } = renderWithProviders(<ProfilePage />);

		await user.type(
			await screen.findByLabelText("Current password"),
			"not-my-password",
		);
		await user.type(screen.getByLabelText("New password"), "brand-new-pass");
		await user.type(
			screen.getByLabelText("Confirm new password"),
			"brand-new-pass",
		);
		await user.click(screen.getByRole("button", { name: "Change password" }));

		expect(
			await screen.findByText("Current password is incorrect"),
		).toBeInTheDocument();
		expect(useAuthStore.getState().status).toBe("authenticated");
	});

	it("checks length and confirmation before sending", async () => {
		const { user } = renderWithProviders(<ProfilePage />);

		await user.type(
			await screen.findByLabelText("Current password"),
			MOCK_PASSWORD,
		);
		await user.type(screen.getByLabelText("New password"), "short");
		await user.type(screen.getByLabelText("Confirm new password"), "other");
		await user.click(screen.getByRole("button", { name: "Change password" }));

		expect(
			await screen.findByText("Use at least 8 characters."),
		).toBeInTheDocument();
		expect(screen.getByText("Passwords don't match.")).toBeInTheDocument();
	});

	it("shows an error with retry when the profile can't load", async () => {
		server.use(
			http.get("*/api/users/me", () =>
				HttpResponse.json({ message: "Boom" }, { status: 500 }),
			),
		);
		renderWithProviders(<ProfilePage />);

		expect(
			await screen.findByText("Couldn't load your profile"),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Try again" }),
		).toBeInTheDocument();
	});
});
