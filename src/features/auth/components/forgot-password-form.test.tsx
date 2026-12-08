import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, it, vi } from "vitest";
import { MOCK_RATE_LIMITED_EMAIL } from "@/mocks/auth.handlers";
import { server } from "@/test/mocks/server";
import { renderWithProviders as render } from "@/test/render";
import { ForgotPasswordForm } from "./forgot-password-form";

vi.mock("@tanstack/react-router", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@tanstack/react-router")>();
	return {
		...actual,
		Link: ({
			children,
			to,
			search,
			...props
		}: {
			children: React.ReactNode;
			to: string;
			search?: Record<string, string>;
		}) => {
			const query = search ? new URLSearchParams(search).toString() : "";
			return (
				<a href={query ? `${to}?${query}` : to} {...props}>
					{children}
				</a>
			);
		},
	};
});

describe("ForgotPasswordForm", () => {
	it("pre-fills the email passed from the login page", () => {
		render(<ForgotPasswordForm initialEmail="lan@example.com" />);
		expect(screen.getByLabelText("Email")).toHaveValue("lan@example.com");
	});

	it("validates the email before sending anything", async () => {
		const user = userEvent.setup();
		const onRequest = vi.fn();
		server.events.on("request:start", onRequest);
		render(<ForgotPasswordForm />);

		await user.click(screen.getByRole("button", { name: "Send reset link" }));
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Email is required.",
		);

		await user.type(screen.getByLabelText("Email"), "not-an-email");
		await user.click(screen.getByRole("button", { name: "Send reset link" }));
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Please enter a valid email address.",
		);

		expect(onRequest).not.toHaveBeenCalled();
		server.events.removeAllListeners();
	});

	it("shows the same neutral confirmation whether or not the account exists", async () => {
		const user = userEvent.setup();
		let sentBody: unknown;
		server.use(
			http.post("*/api/auth/password/forgot", async ({ request }) => {
				sentBody = await request.json();
				return HttpResponse.json({ message: "ok" }, { status: 202 });
			}),
		);
		render(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), "  nobody@example.com ");
		await user.click(screen.getByRole("button", { name: "Send reset link" }));

		expect(
			await screen.findByRole("heading", { name: "Check your email" }),
		).toBeInTheDocument();
		expect(screen.getByRole("status")).toHaveTextContent(
			"If an account exists for nobody@example.com, a password reset link is on its way.",
		);
		expect(sentBody).toEqual({ email: "nobody@example.com" });
		expect(
			screen.getByRole("link", { name: "Back to log in" }),
		).toHaveAttribute("href", "/login?email=nobody%40example.com");
	});

	it("lets the user go back and use a different email", async () => {
		const user = userEvent.setup();
		render(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), "lan@example.com");
		await user.click(screen.getByRole("button", { name: "Send reset link" }));
		await user.click(
			await screen.findByRole("button", { name: "Use a different email" }),
		);

		expect(screen.getByLabelText("Email")).toHaveValue("lan@example.com");
		expect(
			screen.getByRole("button", { name: "Send reset link" }),
		).toBeInTheDocument();
	});

	it("explains rate limiting on HTTP 429", async () => {
		const user = userEvent.setup();
		render(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), MOCK_RATE_LIMITED_EMAIL);
		await user.click(screen.getByRole("button", { name: "Send reset link" }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many requests. Please wait a few minutes and try again.",
		);
		expect(
			screen.queryByRole("heading", { name: "Check your email" }),
		).not.toBeInTheDocument();
	});

	it("shows a connection error when the server fails", async () => {
		const user = userEvent.setup();
		server.use(
			http.post("*/api/auth/password/forgot", () =>
				HttpResponse.json({ message: "boom" }, { status: 500 }),
			),
		);
		render(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), "lan@example.com");
		await user.click(screen.getByRole("button", { name: "Send reset link" }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Unable to reach the server. Please try again later.",
		);
	});
});
