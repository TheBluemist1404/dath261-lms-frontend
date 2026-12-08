import { QueryClientProvider } from "@tanstack/react-query";
import {
	createMemoryHistory,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { useAuthStore } from "@/stores/auth.store";
import { server } from "@/test/mocks/server";
import { createTestQueryClient } from "@/test/render";
import { adminHandlers } from "../testing/handlers";
import { mockAdminDb, resetMockAdminDb } from "../testing/mock-db";

vi.mock("@tanstack/react-devtools", () => ({ TanStackDevtools: () => null }));

function renderAt(path: string) {
	const queryClient = createTestQueryClient();
	const router = createRouter({
		routeTree,
		context: { queryClient },
		history: createMemoryHistory({ initialEntries: [path] }),
	});
	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>,
	);
	return router;
}

async function rows() {
	const table = await screen.findByRole("table", { name: "Audit log entries" });
	return within(table).getAllByRole("row").slice(1);
}

beforeEach(() => {
	resetMockAdminDb();
	server.use(...adminHandlers);
	useAuthStore.getState().setUser({
		id: "admin-1",
		name: "Admin Le",
		email: "admin@example.com",
		role: "admin",
	});
});

describe("Admin audit log", () => {
	it("lists entries newest first with actor, action, target and details", async () => {
		renderAt("/admin/audit-log");

		expect(
			await screen.findByRole("heading", { name: "Audit log" }),
		).toBeInTheDocument();
		const all = await rows();
		expect(all).toHaveLength(5);

		const [security, restore] = all;
		expect(security).toHaveTextContent("Security event");
		expect(security).toHaveTextContent("Suspended login attempt");
		expect(security).toHaveTextContent("Oct 02, 2026 · 16:05 ICT");
		expect(restore).toHaveTextContent("Admin Le");
		expect(restore).toHaveTextContent("Administrator · admin@example.com");
		expect(restore).toHaveTextContent("Account status changed");
		expect(restore).toHaveTextContent("Alex LeUser");
		expect(restore).toHaveTextContent("Suspended → Active");
		expect(restore).toHaveTextContent("Reason: Appeal accepted");
		expect(screen.getByText("Showing 1–5 of 5")).toBeInTheDocument();
	});

	it("sends the filters to the backend and shows the matching entries", async () => {
		const user = userEvent.setup();
		const requests: URLSearchParams[] = [];
		server.events.on("request:start", ({ request }) => {
			const url = new URL(request.url);
			if (url.pathname.endsWith("/admin/audit-logs"))
				requests.push(url.searchParams);
		});
		renderAt("/admin/audit-log");
		await rows();

		await user.selectOptions(
			screen.getByRole("combobox", { name: "Action" }),
			"COURSE_STATUS_CHANGED",
		);
		await waitFor(async () => expect(await rows()).toHaveLength(1));
		expect((await rows())[0]).toHaveTextContent("Draft → Published");

		await user.selectOptions(
			screen.getByRole("combobox", { name: "Action" }),
			"",
		);
		await user.type(
			screen.getByRole("searchbox", { name: "Search actor" }),
			"linh",
		);
		await waitFor(async () => expect(await rows()).toHaveLength(3));

		await user.clear(screen.getByRole("searchbox", { name: "Search actor" }));
		await user.selectOptions(
			screen.getByRole("combobox", { name: "Target type" }),
			"COURSE_BLOCK",
		);
		await waitFor(async () => expect(await rows()).toHaveLength(1));
		expect((await rows())[0]).toHaveTextContent("Processes and threads");

		await waitFor(() => expect(requests.at(-1)?.get("actor")).toBeNull());
		const last = requests.at(-1);
		expect(last?.get("entityType")).toBe("COURSE_BLOCK");
		expect(last?.get("action")).toBeNull();
		expect(last?.get("page")).toBe("1");
		expect(last?.get("pageSize")).toBe("20");
		server.events.removeAllListeners();
	});

	it("filters by ICT day and refuses an inverted range", async () => {
		const user = userEvent.setup();
		renderAt("/admin/audit-log");
		await rows();

		// Seed entries are on Oct 02 ICT.
		const from = screen.getByLabelText("From date");
		const to = screen.getByLabelText("To date");
		await user.type(from, "2026-10-03");
		expect(
			await screen.findByText("No entries match these filters."),
		).toBeInTheDocument();

		await user.clear(from);
		await user.type(from, "2026-10-02");
		await user.type(to, "2026-10-02");
		await waitFor(async () => expect(await rows()).toHaveLength(5));

		await user.clear(to);
		await user.type(to, "2026-10-01");
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"The start date must be on or before the end date.",
		);

		await user.click(screen.getByRole("button", { name: "Clear" }));
		await waitFor(async () => expect(await rows()).toHaveLength(5));
		expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
	});

	it("pages through long logs", async () => {
		const user = userEvent.setup();
		const base = mockAdminDb.audit[0];
		mockAdminDb.audit = Array.from({ length: 45 }, (_, index) => ({
			...base,
			id: `bulk-${index}`,
			entityLabel: `Entry ${index + 1}`,
		}));
		renderAt("/admin/audit-log");

		expect(await rows()).toHaveLength(20);
		expect(screen.getByText("Showing 1–20 of 45")).toBeInTheDocument();
		expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

		await user.click(screen.getByRole("button", { name: "Next" }));
		expect(await screen.findByText("Showing 21–40 of 45")).toBeInTheDocument();
		await user.click(screen.getByRole("button", { name: "Next" }));
		expect(await screen.findByText("Showing 41–45 of 45")).toBeInTheDocument();
		expect(await rows()).toHaveLength(5);
		expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
	});

	it("records a suspension made on the Users page", async () => {
		const user = userEvent.setup();
		const router = renderAt("/admin/users");
		await user.click(await screen.findByRole("button", { name: /Mai Tran/ }));
		await user.click(screen.getByRole("button", { name: "Suspend account" }));
		const dialog = await screen.findByRole("dialog");
		const reason = within(dialog).getByLabelText(/Reason/);
		await user.clear(reason);
		await user.type(reason, "Spam links");
		await user.click(
			within(dialog).getByRole("button", { name: "Suspend account" }),
		);
		await screen.findByRole("button", { name: "Restore account" });

		await router.navigate({ to: "/admin/audit-log" });
		const [latest] = await rows();
		expect(latest).toHaveTextContent("Account status changed");
		expect(latest).toHaveTextContent("Mai Tran");
		expect(latest).toHaveTextContent("Active → Suspended");
		expect(latest).toHaveTextContent("Reason: Spam links");
	});

	it("shows an error with a retry", async () => {
		server.use(
			http.get("*/api/admin/audit-logs", () =>
				HttpResponse.json(
					{ statusCode: 500, message: "Database unavailable" },
					{ status: 500 },
				),
			),
		);
		renderAt("/admin/audit-log");
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Database unavailable",
		);
		expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
	});
});
