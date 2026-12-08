import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { refreshAccessToken } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth.store";
import type { UpdateProfileDto, UserProfileDto } from "../types";
import { changeMyPassword, getMyProfile, updateMyProfile } from "./profile.api";

export const profileKeys = {
	me: ["users", "me"] as const,
};

export function myProfileQuery() {
	return queryOptions({
		queryKey: profileKeys.me,
		queryFn: ({ signal }) => getMyProfile(signal),
	});
}

export function fullNameOf(
	profile: Pick<UserProfileDto, "firstName" | "lastName">,
) {
	return [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
}

export function useUpdateMyProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (dto: UpdateProfileDto) => updateMyProfile(dto),
		onSuccess: (profile) => {
			queryClient.setQueryData(profileKeys.me, profile);
			// Show the new name in the header and sidebar right away.
			const { user, setUser } = useAuthStore.getState();
			const name = fullNameOf(profile);
			if (user && name) setUser({ ...user, name });
			// The current access token still carries the old name; a refreshed one
			// carries the new name for everything that reads token claims.
			void refreshAccessToken().catch(() => undefined);
		},
	});
}

export function useChangeMyPassword() {
	return useMutation({ mutationFn: changeMyPassword });
}
