import { catalogRepository } from "./catalog.repository";

export const catalogService = {
  search: (q?: string, limit?: number) => catalogRepository.search(q, limit),
  featured: (limit?: number) => catalogRepository.featured(limit),
  trending: (limit?: number) => catalogRepository.trending(limit)
};
