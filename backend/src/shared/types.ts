import type { UserRole, UserStatus } from "@prisma/client";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  artistProfileId?: string | null;
};

export type ApiSuccess<T> = {
  ok: true;
  message: string;
  data: T;
};

export type ApiError = {
  ok: false;
  message: string;
  errors?: unknown;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  meta: PaginationMeta;
};

export {};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
