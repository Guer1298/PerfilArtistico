import { prisma } from "../../prisma/client";
import { slugify } from "../../utils/slug";
import { upsertArtistCategorySchema } from "./artist-categories.schemas";
import type { z } from "zod";

type CategoryInput = z.infer<typeof upsertArtistCategorySchema>;

export const artistCategoriesRepository = {
  list() {
    return prisma.artistCategory.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { name: "asc" }
    });
  },

  create(input: CategoryInput) {
    return prisma.artistCategory.create({
      data: {
        ...input,
        slug: input.slug ?? slugify(input.name)
      }
    });
  },

  update(id: string, input: CategoryInput) {
    return prisma.artistCategory.update({
      where: { id },
      data: {
        ...input,
        slug: input.slug ?? (input.name ? slugify(input.name) : undefined)
      }
    });
  },

  softDelete(id: string) {
    return prisma.artistCategory.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false }
    });
  }
};
