import type { AccountStatusDto, UserRoleDto } from "@/features/auth/types";

/** GET/PATCH /api/users/me response. */
export interface UserProfileDto {
	id: string;
	email: string;
	role: UserRoleDto;
	status: AccountStatusDto;
	firstName: string | null;
	lastName: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface UpdateProfileDto {
	firstName?: string;
	lastName?: string;
}

export interface ChangePasswordDto {
	currentPassword: string;
	newPassword: string;
}
