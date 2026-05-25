import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import { uniqueSlug } from "../../utils/slug";
import type { CreateArticleInput, ListArticlesQuery, UpdateArticleInput } from "./articles.schemas";

function buildWhere(query: ListArticlesQuery, publicOnly: boolean): Prisma.ArticleWhereInput {
  const where: Prisma.ArticleWhereInput = { deletedAt: null, status: publicOnly ? "PUBLISHED" : query.status };
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { excerpt: { contains: query.search, mode: "insensitive" } },
      { content: { contains: query.search, mode: "insensitive" } }
    ];
  }
  return where;
}

export const articlesRepository = {
  async list(query: ListArticlesQuery, pagination: { skip: number; take: number }, publicOnly = true) {
    const where = buildWhere(query, publicOnly);
    const [items, total] = await prisma.$transaction([
      prisma.article.findMany({ where, orderBy: { createdAt: "desc" }, skip: pagination.skip, take: pagination.take }),
      prisma.article.count({ where })
    ]);
    return { items, total };
  },
  findBySlug(slug: string) {
    return prisma.article.findFirst({ where: { slug, status: "PUBLISHED", deletedAt: null } });
  },
  findById(id: string) {
    return prisma.article.findFirst({ where: { id, deletedAt: null } });
  },
  create(authorId: string, input: CreateArticleInput) {
    return prisma.article.create({ data: { ...input, authorId, slug: uniqueSlug(input.title), publishedAt: input.status === "PUBLISHED" ? new Date() : undefined } });
  },
  update(id: string, input: UpdateArticleInput) {
    return prisma.article.update({ where: { id }, data: input });
  },
  softDelete(id: string) {
    return prisma.article.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  }
};
