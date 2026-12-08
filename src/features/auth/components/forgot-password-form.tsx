import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/http/errors";
import { requestPasswordResetApi } from "../api/auth.api";
import { EMAIL_REGEX } from "../constants";
import { AuthBanner } from "./auth-banner";
import { AuthLayout } from "./auth-layout";

export interface ForgotPasswordFormProps {
	initialEmail?: string;
	className?: string;
}

export function ForgotPasswordForm({
	initialEmail = "",
	className = "",
}: ForgotPasswordFormProps) {
	const [email, setEmail] = useState(initialEmail);
	const [emailError, setEmailError] = useState<string | null>(null);
	const [bannerError, setBannerError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [sentTo, setSentTo] = useState<string | null>(null);

	const validateClient = (): boolean => {
		setEmailError(null);
		setBannerError(null);

		const trimmedEmail = email.trim();
		if (!trimmedEmail) {
			setEmailError("Email is required.");
			return false;
		}
		if (!EMAIL_REGEX.test(trimmedEmail)) {
			setEmailError("Please enter a valid email address.");
			return false;
		}
		return true;
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!validateClient() || isSubmitting) return;

		setIsSubmitting(true);
		const trimmedEmail = email.trim();

		try {
			await requestPasswordResetApi(trimmedEmail);
			setSentTo(trimmedEmail);
		} catch (error: unknown) {
			const status = getApiErrorStatus(error);

			if (status === 429) {
				setBannerError(
					"Too many requests. Please wait a few minutes and try again.",
				);
			} else if (status === 400) {
				setBannerError(
					getApiErrorMessage(error, "Please enter a valid email address."),
				);
			} else {
				setBannerError("Unable to reach the server. Please try again later.");
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<AuthLayout
			heroTitle="Locked out? It happens."
			heroSubtitle="We'll email you a one-time link so you can choose a new password and get back to your courses and notes."
			title={sentTo ? "Check your email" : "Forgot your password?"}
			subtitle={
				sentTo
					? "Follow the link in the email to choose a new password."
					: "Enter the email you signed up with and we'll send you a reset link."
			}
			className={className}
		>
			{sentTo ? (
				<div className="flex flex-col gap-5">
					<AuthBanner
						variant="success"
						title="Request received"
						message={
							<>
								If an account exists for <strong>{sentTo}</strong>, a password
								reset link is on its way. The link expires in 30 minutes and
								works once.
							</>
						}
					/>
					<p className="text-sm text-muted">
						Didn't get it? Check your spam folder, or try again in a few
						minutes.
					</p>
					<div className="flex flex-col gap-3">
						<Link
							to="/login"
							search={{ email: sentTo }}
							className={buttonVariants({
								variant: "primary",
								size: "lg",
								className: "w-full",
							})}
						>
							Back to log in
						</Link>
						<Button
							type="button"
							variant="secondary"
							size="lg"
							className="w-full"
							onClick={() => setSentTo(null)}
						>
							Use a different email
						</Button>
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
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="forgot-email"
								className="text-xs font-semibold text-ink"
							>
								Email
							</label>
							<input
								id="forgot-email"
								name="email"
								type="email"
								placeholder="alex@example.com"
								autoComplete="email"
								value={email}
								onChange={(e) => {
									setEmail(e.target.value);
									if (emailError) setEmailError(null);
								}}
								disabled={isSubmitting}
								aria-invalid={Boolean(emailError)}
								aria-describedby={emailError ? "forgot-email-error" : undefined}
								className={`field h-11 ${emailError ? "border-error" : ""}`}
							/>
							{emailError && (
								<p
									id="forgot-email-error"
									role="alert"
									className="text-xs text-error"
								>
									{emailError}
								</p>
							)}
						</div>

						<div className="mt-2 flex flex-col gap-3">
							<Button
								type="submit"
								variant="primary"
								size="md"
								loading={isSubmitting}
								loadingText="Sending link..."
								className="w-full"
							>
								Send reset link
							</Button>

							<Link
								to="/login"
								search={email.trim() ? { email: email.trim() } : {}}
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
