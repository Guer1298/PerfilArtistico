import { prisma } from "../../prisma/client";
import { slugify } from "../../utils/slug";
import { upsertDisciplineSchema } from "./disciplines.schemas";
import type { z } from "zod";

type DisciplineInput = z.infer<typeof upsertDisciplineSchema>;

export const disciplinesRepository = {
  list() {
    return prisma.artisticDiscipline.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: [{ type: "asc" }, { name: "asc" }]
    });
  },

  create(input: DisciplineInput) {
    return prisma.artisticDiscipline.create({
      data: {
        ...input,
        slug: input.slug ?? slugify(input.name)
      }
    });
  },

  update(id: string, input: Partial<DisciplineInput>) {
    return prisma.artisticDiscipline.update({
      where: { id },
      data: {
        ...input,
        slug: input.slug ?? (input.name ? slugify(input.name) : undefined)
      }
    });
  },

  softDelete(id: string) {
    return prisma.artisticDiscipline.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false }
    });
  }
};
