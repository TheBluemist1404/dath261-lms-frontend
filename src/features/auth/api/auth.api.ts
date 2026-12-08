import type { AxiosRequestConfig } from "axios";
import { httpClient } from "@/lib/http/client";
import type {
	AuthTokenResponseDto,
	LoginCredentials,
	RegisterDto,
	RegisterPayload,
	RegisterResponseDto,
	RegisterRoleDto,
} from "../types";

export async function loginApi(
	credentials: LoginCredentials,
): Promise<AuthTokenResponseDto> {
	const response = await httpClient.post<AuthTokenResponseDto>(
		"/auth/login",
		credentials,
		{ withCredentials: true, skipAuthRefresh: true },
	);
	return response.data;
}

export async function registerApi(
	payload: RegisterPayload,
): Promise<RegisterResponseDto> {
	const dto: RegisterDto = {
		email: payload.email,
		password: payload.password,
		role: payload.role.toUpperCase() as RegisterRoleDto,
		firstName: payload.firstName,
		lastName: payload.lastName,
	};

	const response = await httpClient.post<RegisterResponseDto>(
		"/auth/register",
		dto,
	);
	return response.data;
}

export async function refreshApi(
	config?: AxiosRequestConfig,
): Promise<AuthTokenResponseDto> {
	const response = await httpClient.post<AuthTokenResponseDto>(
		"/auth/refresh",
		null,
		{
			withCredentials: true,
			skipAuthRefresh: true,
			...config,
		},
	);
	return response.data;
}

export async function logoutApi(): Promise<void> {
	await httpClient.post<void>("/auth/logout", null, {
		withCredentials: true,
		skipAuthRefresh: true,
	});
}

export interface ForgotPasswordResponseDto {
	message: string;
}

export interface ResetPasswordPayload {
	token: string;
	password: string;
}

/** Always resolves for a well-formed email, whether or not an account exists. */
export async function requestPasswordResetApi(
	email: string,
): Promise<ForgotPasswordResponseDto> {
	const response = await httpClient.post<ForgotPasswordResponseDto>(
		"/auth/password/forgot",
		{ email },
		{ skipAuthRefresh: true },
	);
	return response.data;
}

/** Sets a new password from an emailed reset token; every session is signed out. */
export async function resetPasswordApi(
	payload: ResetPasswordPayload,
): Promise<void> {
	await httpClient.post<void>("/auth/password/reset", payload, {
		skipAuthRefresh: true,
	});
}
