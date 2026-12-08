import { expect, test } from "@playwright/test";

test.describe("Password recovery", () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem("nodus_logout_tombstone", "true");
		});
	});

	test("requests a reset link from the login page without revealing accounts", async ({
		page,
	}) => {
		await page.goto("/login");
		await page.getByLabel("Email", { exact: true }).fill("lan@example.com");
		await page.getByRole("link", { name: "Forgot password?" }).click();

		await expect(page).toHaveURL(/\/forgot-password\?email=lan%40example\.com/);
		await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
			"lan@example.com",
		);

		await page.getByRole("button", { name: "Send reset link" }).click();

		await expect(
			page.getByRole("heading", { name: "Check your email" }),
		).toBeVisible();
		await expect(page.getByRole("status")).toContainText(
			"If an account exists for lan@example.com",
		);
	});

	test("sets a new password and returns to login with a confirmation", async ({
		page,
	}) => {
		await page.goto("/reset-password?token=good-token");

		await page
			.getByLabel("New password", { exact: true })
			.fill("brand-new-pass");
		await page
			.getByLabel("Confirm new password", { exact: true })
			.fill("brand-new-pass");
		await page.getByRole("button", { name: "Update password" }).click();

		await expect(page).toHaveURL(/\/login\?reset=true/);
		await expect(page.getByRole("status")).toContainText(
			"Password updated. Log in with your new password.",
		);
	});

	test("explains an expired link and offers a new one", async ({ page }) => {
		await page.goto("/reset-password?token=expired-token");

		await page
			.getByLabel("New password", { exact: true })
			.fill("brand-new-pass");
		await page
			.getByLabel("Confirm new password", { exact: true })
			.fill("brand-new-pass");
		await page.getByRole("button", { name: "Update password" }).click();

		await expect(
			page.getByRole("heading", { name: "Link expired" }),
		).toBeVisible();
		await page.getByRole("link", { name: "Request a new link" }).click();
		await expect(page).toHaveURL(/\/forgot-password/);
	});
});
