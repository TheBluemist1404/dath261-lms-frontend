import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/http/errors";
import { resetPasswordApi } from "../api/auth.api";
import { AuthBanner } from "./auth-banner";
import { AuthLayout } from "./auth-layout";
import { PasswordField } from "./password-field";

const INVALID_LINK_MESSAGE = "This reset link is invalid or has expired.";

export interface ResetPasswordFormProps {
	token?: string;
	className?: string;
}

export function ResetPasswordForm({
	token,
	className = "",
}: ResetPasswordFormProps) {
	const navigate = useNavigate();

	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [passwordError, setPasswordError] = useState<string | null>(null);
	const [confirmError, setConfirmError] = useState<string | null>(null);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [linkInvalid, setLinkInvalid] = useState(!token);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const validateClient = (): boolean => {
		let isValid = true;
		setPasswordError(null);
		setConfirmError(null);
		setBannerError(null);

		if (!password) {
			isValid = false;
			setPasswordError("Password is required.");
		} else if (password.length < 8 || password.length > 72) {
			isValid = false;
			setPasswordError("Password must be between 8 and 72 characters.");
		}

		if (!confirmPassword) {
			isValid = false;
			setConfirmError("Please confirm your new password.");
		} else if (password && confirmPassword !== password) {
			isValid = false;
			setConfirmError("Passwords do not match.");
		}

		return isValid;
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!token || !validateClient() || isSubmitting) return;

		setIsSubmitting(true);

		try {
			await resetPasswordApi({ token, password });
			await navigate({ to: "/login", search: { reset: true } });
		} catch (error: unknown) {
			const status = getApiErrorStatus(error);
			const message = getApiErrorMessage(error, "");

			if (status === 400 && /invalid|expired/i.test(message)) {
				setLinkInvalid(true);
			} else if (status === 429) {
				setBannerError(
					"Too many attempts. Please wait a few minutes and try again.",
				);
			} else if (status === 400) {
				setBannerError(message || "Please check your new password.");
			} else {
				setBannerError("Unable to reach the server. Please try again later.");
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<AuthLayout
			heroTitle="Fresh start, same notes."
			heroSubtitle="Choose a new password. For your safety, every device signed in to your account will be signed out."
			title={linkInvalid ? "Link expired" : "Set a new password"}
			subtitle={
				linkInvalid
					? "Reset links work once and expire after 30 minutes."
					: "Use 8 to 72 characters. You'll log in again afterwards."
			}
			className={className}
		>
			{linkInvalid ? (
				<div className="flex flex-col gap-5">
					<AuthBanner
						variant="error"
						title={
							token ? INVALID_LINK_MESSAGE : "This reset link is incomplete."
						}
						message="Request a new link and use the newest email we send you."
					/>
					<div className="flex flex-col gap-3">
						<Link
							to="/forgot-password"
							className={buttonVariants({
								variant: "primary",
								size: "lg",
								className: "w-full",
							})}
						>
							Request a new link
						</Link>
						<Link
							to="/login"
							className={buttonVariants({
								variant: "secondary",
								size: "lg",
								className: "w-full",
							})}
						>
							Back to log in
						</Link>
					</div>
				</div>
			) : (
				<>
					{bannerError && (
						<div className="mb-5">
							<AuthBanner
								variant="error"
								message={bannerError}
								onClose={() => setBannerError(null)}
							/>
						</div>
					)}

					<form
						onSubmit={handleSubmit}
						noValidate
						className="flex flex-col gap-4"
					>
						<PasswordField
							id="reset-password"
							name="password"
							label="New password"
							autoComplete="new-password"
							value={password}
							onChange={(e) => {
								setPassword(e.target.value);
								if (passwordError) setPasswordError(null);
							}}
							error={passwordError}
							hint="8 to 72 characters."
							disabled={isSubmitting}
						/>

						<PasswordField
							id="reset-password-confirm"
							name="confirmPassword"
							label="Confirm new password"
							autoComplete="new-password"
							value={confirmPassword}
							onChange={(e) => {
								setConfirmPassword(e.target.value);
								if (confirmError) setConfirmError(null);
							}}
							error={confirmError}
							disabled={isSubmitting}
						/>

						<div className="mt-2 flex flex-col gap-3">
							<Button
								type="submit"
								variant="primary"
								size="md"
								loading={isSubmitting}
								loadingText="Updating password..."
								className="w-full"
							>
								Update password
							</Button>

							<Link
								to="/login"
								className={buttonVariants({
									variant: "secondary",
									size: "lg",
									className: "w-full",
								})}
							>
								Back to log in
							</Link>
						</div>
					</form>
				</>
			)}
		</AuthLayout>
	);
}
