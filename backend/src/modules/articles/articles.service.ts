import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import { articlesRepository } from "./articles.repository";
import type { CreateArticleInput, ListArticlesQuery, UpdateArticleInput } from "./articles.schemas";

export const articlesService = {
  async listPublic(query: ListArticlesQuery) {
    const pagination = getPagination(query);
    const result = await articlesRepository.list(query, pagination, true);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async listAdmin(query: ListArticlesQuery) {
    const pagination = getPagination(query);
    const result = await articlesRepository.list(query, pagination, false);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async getBySlug(slug: string) {
    const article = await articlesRepository.findBySlug(slug);
    if (!article) throw new AppError("Articulo no encontrado", 404);
    return article;
  },
  create(input: CreateArticleInput, user: AuthUser) {
    return articlesRepository.create(user.id, input);
  },
  async update(id: string, input: UpdateArticleInput) {
    const article = await articlesRepository.findById(id);
    if (!article) throw new AppError("Articulo no encontrado", 404);
    return articlesRepository.update(id, input);
  },
  async remove(id: string) {
    const article = await articlesRepository.findById(id);
    if (!article) throw new AppError("Articulo no encontrado", 404);
    return articlesRepository.softDelete(id);
  }
};
