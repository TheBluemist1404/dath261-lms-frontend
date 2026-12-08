import { expect, test } from "@playwright/test";
import { PASSWORD, registerAccount, signIn } from "./support";

/**
 * Brief §4.1c user profiles: a user opens their profile from the sidebar account
 * card, renames themselves (the new name shows across the app and survives a
 * reload), then changes their password and signs back in with it.
 */
test("a student edits their name and changes their password", async ({
	page,
	request,
}) => {
	const email = await registerAccount(request, "STUDENT", "Profile");
	await signIn(page, email);

	const rail = page.getByRole("complementary");
	await rail.getByRole("link", { name: "Your profile" }).click();
	await expect(page).toHaveURL(/\/profile$/);
	await expect(
		page.getByRole("heading", { name: "Your profile" }),
	).toBeVisible();
	const account = page.getByRole("region", { name: "Account" });
	await expect(account.getByText(email)).toBeVisible();
	await expect(account.getByText("Student", { exact: true })).toBeVisible();

	await page.getByLabel("First name").fill("Minh");
	await page.getByLabel("Last name").fill("Tran Van");
	await page.getByRole("button", { name: "Save changes" }).click();
	await expect(page.getByText("Your name is saved.")).toBeVisible();
	await expect(rail.getByText("Minh Tran Van")).toBeVisible();
	await expect(
		page.getByRole("link", { name: "Profile for Minh Tran Van" }),
	).toBeVisible();

	// The refresh cookie re-issues a token carrying the new name.
	await page.reload();
	await expect(rail.getByText("Minh Tran Van")).toBeVisible();
	await expect(page.getByLabel("First name")).toHaveValue("Minh");

	const newPassword = `${PASSWORD}-new`;
	await page.getByLabel("Current password").fill("wrong-password-1");
	await page.getByLabel("New password", { exact: true }).fill(newPassword);
	await page.getByLabel("Confirm new password").fill(newPassword);
	await page.getByRole("button", { name: "Change password" }).click();
	await expect(page.getByText("Current password is incorrect")).toBeVisible();

	await page.getByLabel("Current password").fill(PASSWORD);
	await page.getByRole("button", { name: "Change password" }).click();
	await expect(
		page.getByText("Password changed. Other devices have been signed out."),
	).toBeVisible();

	// This session stays signed in after the change.
	await page.reload();
	await expect(page).toHaveURL(/\/profile$/);

	await rail.getByRole("button", { name: "Sign out" }).click();
	await expect(page).toHaveURL(/\/login|\/$/);
	await signIn(page, email, newPassword);
	await expect(page).toHaveURL(/\/dashboard$/);
});
