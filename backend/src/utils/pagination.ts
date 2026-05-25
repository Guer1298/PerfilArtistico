import type { PaginationMeta } from "../shared/types";

const MAX_LIMIT = 100;

export function getPagination(query: { page?: unknown; limit?: unknown }) {
  const page = Math.max(Number(query.page ?? 1), 1);
  const rawLimit = Math.max(Number(query.limit ?? 12), 1);
  const limit = Math.min(rawLimit, MAX_LIMIT);
  const skip = (page - 1) * limit;

  return { page, limit, skip, take: limit };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(Math.ceil(total / limit), 1)
  };
}
