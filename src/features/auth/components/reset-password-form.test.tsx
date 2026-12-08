import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { renderWithProviders as render } from "@/test/render";
import { ResetPasswordForm } from "./reset-password-form";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@tanstack/react-router")>();
	return {
		...actual,
		useNavigate: () => mockNavigate,
		Link: ({
			children,
			to,
			...props
		}: {
			children: React.ReactNode;
			to: string;
		}) => (
			<a href={to} {...props}>
				{children}
			</a>
		),
	};
});

async function fillAndSubmit(password: string, confirm = password) {
	const user = userEvent.setup();
	if (password)
		await user.type(screen.getByLabelText("New password"), password);
	if (confirm)
		await user.type(screen.getByLabelText("Confirm new password"), confirm);
	await user.click(screen.getByRole("button", { name: "Update password" }));
}

describe("ResetPasswordForm", () => {
	beforeEach(() => {
		mockNavigate.mockClear();
	});

	it("asks for a new link when the token is missing", () => {
		render(<ResetPasswordForm />);

		expect(
			screen.getByRole("heading", { name: "Link expired" }),
		).toBeInTheDocument();
		expect(screen.getByRole("alert")).toHaveTextContent(
			"This reset link is incomplete.",
		);
		expect(
			screen.getByRole("link", { name: "Request a new link" }),
		).toHaveAttribute("href", "/forgot-password");
		expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
	});

	it("validates length and confirmation before calling the API", async () => {
		const onRequest = vi.fn();
		server.events.on("request:start", onRequest);
		render(<ResetPasswordForm token="good-token" />);

		await fillAndSubmit("short");
		expect(
			await screen.findByText("Password must be between 8 and 72 characters."),
		).toBeInTheDocument();

		await userEvent.setup().clear(screen.getByLabelText("New password"));
		await userEvent
			.setup()
			.clear(screen.getByLabelText("Confirm new password"));
		await fillAndSubmit("long-enough-1", "long-enough-2");
		expect(
			await screen.findByText("Passwords do not match."),
		).toBeInTheDocument();

		await userEvent.setup().clear(screen.getByLabelText("New password"));
		await userEvent
			.setup()
			.clear(screen.getByLabelText("Confirm new password"));
		await fillAndSubmit("x".repeat(73));
		expect(
			await screen.findByText("Password must be between 8 and 72 characters."),
		).toBeInTheDocument();

		expect(onRequest).not.toHaveBeenCalled();
		server.events.removeAllListeners();
	});

	it("sends the token and new password, then returns to login with a banner flag", async () => {
		let sentBody: unknown;
		server.use(
			http.post("*/api/auth/password/reset", async ({ request }) => {
				sentBody = await request.json();
				return new HttpResponse(null, { status: 204 });
			}),
		);
		render(<ResetPasswordForm token="good-token" />);

		await fillAndSubmit("brand-new-password");

		await vi.waitFor(() =>
			expect(mockNavigate).toHaveBeenCalledWith({
				to: "/login",
				search: { reset: true },
			}),
		);
		expect(sentBody).toEqual({
			token: "good-token",
			password: "brand-new-password",
		});
	});

	it("switches to the expired-link state on HTTP 400 for a bad token", async () => {
		render(<ResetPasswordForm token="expired-token" />);

		await fillAndSubmit("brand-new-password");

		expect(
			await screen.findByRole("heading", { name: "Link expired" }),
		).toBeInTheDocument();
		expect(screen.getByRole("alert")).toHaveTextContent(
			"This reset link is invalid or has expired.",
		);
		expect(
			screen.getByRole("link", { name: "Request a new link" }),
		).toHaveAttribute("href", "/forgot-password");
		expect(mockNavigate).not.toHaveBeenCalled();
	});

	it("explains rate limiting on HTTP 429 and keeps the form", async () => {
		render(<ResetPasswordForm token="rate-limited-token" />);

		await fillAndSubmit("brand-new-password");

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Please wait a few minutes and try again.",
		);
		expect(screen.getByLabelText("New password")).toBeInTheDocument();
		expect(mockNavigate).not.toHaveBeenCalled();
	});
});
