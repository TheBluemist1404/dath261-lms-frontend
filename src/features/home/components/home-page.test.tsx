import { QueryClientProvider } from "@tanstack/react-query";
import {
	createMemoryHistory,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { coursePage, mockPublishedCourses } from "@/mocks/courses.fixtures";
import { routeTree } from "@/routeTree.gen";
import { type UserRole, useAuthStore } from "@/stores/auth.store";
import { server } from "@/test/mocks/server";
import { createTestQueryClient } from "@/test/render";

vi.mock("@tanstack/react-devtools", () => ({ TanStackDevtools: () => null }));

const catalogUrl = "*/api/courses/catalog";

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

async function findLanding() {
	return screen.findByRole("heading", {
		level: 1,
		name: "Build knowledge that stays with you.",
	});
}

describe("landing page", () => {
	beforeEach(() => {
		useAuthStore.getState().setUser(null);
	});

	it("pitches the product to signed-out visitors with register and log in", async () => {
		server.use(http.get(catalogUrl, () => HttpResponse.json(coursePage([]))));
		renderAt("/");

		const hero = (await findLanding()).closest("section");
		if (!hero) throw new Error("hero section missing");
		expect(
			within(hero).getByRole("link", { name: "Get started" }),
		).toHaveAttribute("href", "/register");
		expect(within(hero).getByRole("link", { name: "Log in" })).toHaveAttribute(
			"href",
			"/login",
		);

		for (const feature of [
			"Guided courses",
			"A workspace that is yours",
			"Study together, live",
		]) {
			expect(
				screen.getByRole("heading", { level: 3, name: feature }),
			).toBeInTheDocument();
		}
		expect(screen.getByRole("link", { name: "Nodus home" })).toBeVisible();
		const site = screen.getByRole("navigation", { name: "Site" });
		const tabs = within(site).getAllByRole("link");
		expect(
			tabs.map((tab) => [tab.textContent, tab.getAttribute("href")]),
		).toEqual([
			["Home", "/"],
			["Catalog", "/catalog"],
			["Testimonials", "/#testimonials"],
			["Contact", "/#contact"],
		]);
		expect(within(site).getByRole("link", { name: "Home" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(
			screen.getByRole("heading", { level: 2, name: "What learners say" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: "hello@nodus.example" }),
		).toHaveAttribute("href", "mailto:hello@nodus.example");
		expect(screen.getByText(/All rights reserved\./)).toHaveTextContent(
			`© ${new Date().getFullYear()} Nodus. All rights reserved.`,
		);
		expect(
			screen.queryByRole("navigation", {
				name: "Primary navigation",
				hidden: true,
			}),
		).not.toBeInTheDocument();
	});

	it("previews the first three published courses and links them to the catalog", async () => {
		server.use(
			http.get(catalogUrl, () =>
				HttpResponse.json(coursePage(mockPublishedCourses)),
			),
		);
		renderAt("/");

		const heading = await screen.findByRole("heading", {
			name: "Explore courses",
		});
		const section = heading.closest("section");
		if (!section) throw new Error("preview section missing");
		const cards = within(section).getAllByRole("listitem");
		expect(cards).toHaveLength(3);
		expect(within(cards[0]).getByText("Operating Systems")).toBeVisible();
		expect(
			within(section).queryByText("Computer Networks"),
		).not.toBeInTheDocument();
		const links = within(section).getAllByRole("link");
		expect(links).toHaveLength(4);
		const hrefs = links.map((link) => link.getAttribute("href"));
		expect(hrefs.filter((href) => href === "/catalog")).toHaveLength(1);
		expect(hrefs.filter((href) => href?.startsWith("/courses/"))).toHaveLength(
			3,
		);
	});

	it("serves the course catalog to guests with active navigation", async () => {
		const router = renderAt("/catalog");

		expect(
			await screen.findByRole("heading", { level: 1, name: "Explore courses" }),
		).toBeInTheDocument();
		const site = screen.getByRole("navigation", { name: "Site" });
		expect(within(site).getByRole("link", { name: "Catalog" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(
			within(site).getByRole("link", { name: "Home" }),
		).not.toHaveAttribute("aria-current");
		expect(within(site).getByRole("link", { name: "Home" })).toHaveAttribute(
			"href",
			"/",
		);
		expect(router.state.location.pathname).toBe("/catalog");
	});

	it.each([
		[
			"the catalog API is missing",
			() => new HttpResponse(null, { status: 404 }),
		],
		["guests are refused", () => new HttpResponse(null, { status: 401 })],
		["no course is published", () => HttpResponse.json(coursePage([]))],
	])("hides the course preview when %s", async (_case, respond) => {
		let calls = 0;
		server.use(
			http.get(catalogUrl, () => {
				calls += 1;
				return respond();
			}),
		);
		renderAt("/");

		await findLanding();
		await waitFor(() => expect(calls).toBe(1));
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(
			screen.queryByRole("heading", { name: "Explore courses" }),
		).not.toBeInTheDocument();
		expect(calls).toBe(1);
	});

	it.each([
		["student", "/dashboard"],
		["lecturer", "/instructor/courses"],
		["admin", "/admin"],
	] as const)("sends a signed-in %s to %s", async (role: UserRole, home) => {
		server.use(
			http.get("*/api/users/me/enrollments", () =>
				HttpResponse.json({
					data: [],
					meta: {
						total: 0,
						page: 1,
						limit: 50,
						totalPages: 0,
						hasNextPage: false,
						hasPrevPage: false,
						hasPreviousPage: false,
					},
				}),
			),
			http.get("*", () => HttpResponse.json([])),
		);
		useAuthStore.getState().setUser({
			id: `${role}-1`,
			name: `Test ${role}`,
			email: `${role}@example.com`,
			role,
		});
		const router = renderAt("/");

		await waitFor(() => expect(router.state.location.pathname).toBe(home));
		expect(
			screen.queryByRole("heading", {
				name: "Build knowledge that stays with you.",
			}),
		).not.toBeInTheDocument();
	});
});
