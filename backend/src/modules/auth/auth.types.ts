import type { UserRole, UserStatus } from "@prisma/client";

export type SafeUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
  artistProfileId?: string | null;
  createdAt: Date;
};

export type AuthResult = {
  user: SafeUser;
  token: string;
};
