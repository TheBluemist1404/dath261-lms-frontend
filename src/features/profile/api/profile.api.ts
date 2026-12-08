import { httpClient } from "@/lib/http/client";
import type {
	ChangePasswordDto,
	UpdateProfileDto,
	UserProfileDto,
} from "../types";

export async function getMyProfile(
	signal?: AbortSignal,
): Promise<UserProfileDto> {
	const response = await httpClient.get<UserProfileDto>("/users/me", {
		signal,
	});
	return response.data;
}

export async function updateMyProfile(
	dto: UpdateProfileDto,
): Promise<UserProfileDto> {
	const response = await httpClient.patch<UserProfileDto>("/users/me", dto);
	return response.data;
}

/**
 * Lives under /auth so the browser sends the refresh cookie: the server keeps
 * this session signed in and signs out every other one.
 */
export async function changeMyPassword(dto: ChangePasswordDto): Promise<void> {
	await httpClient.patch("/auth/password", dto, { withCredentials: true });
}
