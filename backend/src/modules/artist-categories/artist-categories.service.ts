import { artistCategoriesRepository } from "./artist-categories.repository";
import { upsertArtistCategorySchema } from "./artist-categories.schemas";
import type { z } from "zod";

type CategoryInput = z.infer<typeof upsertArtistCategorySchema>;

export const artistCategoriesService = {
  list: () => artistCategoriesRepository.list(),
  create: (input: CategoryInput) => artistCategoriesRepository.create(input),
  update: (id: string, input: CategoryInput) => artistCategoriesRepository.update(id, input),
  remove: (id: string) => artistCategoriesRepository.softDelete(id)
};
