import type { UserRole } from "@prisma/client";

export const PUBLIC_ROLES = ["FOLLOWER", "ARTIST"] as const;

export const ROLE_REDIRECTS: Record<UserRole, string> = {
  FOLLOWER: "/me",
  ARTIST: "/artist/dashboard",
  MANAGER: "/manager/dashboard",
  PLATFORM_ADMIN: "/admin/dashboard"
};

export const REQUEST_MODELS = {
  contact: "contactRequest",
  booking: "bookingRequest",
  collaboration: "collaborationRequest"
} as const;
