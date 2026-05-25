import { disciplinesRepository } from "./disciplines.repository";
import { upsertDisciplineSchema } from "./disciplines.schemas";
import type { z } from "zod";

type DisciplineInput = z.infer<typeof upsertDisciplineSchema>;

export const disciplinesService = {
  list: () => disciplinesRepository.list(),
  create: (input: DisciplineInput) => disciplinesRepository.create(input),
  update: (id: string, input: Partial<DisciplineInput>) => disciplinesRepository.update(id, input),
  remove: (id: string) => disciplinesRepository.softDelete(id)
};
