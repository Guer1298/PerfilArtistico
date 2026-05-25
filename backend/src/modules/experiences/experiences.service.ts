import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { experiencesRepository } from "./experiences.repository";
import type { ExperienceInput, ExperienceUpdateInput } from "./experiences.schemas";

async function assertManage(user: AuthUser, artistProfileId: string) {
  if (!(await canManageArtistProfile(user, artistProfileId))) {
    throw new AppError("No puedes gestionar esta experiencia", 403);
  }
}

async function getRecord(id: string) {
  const record = await experiencesRepository.findById(id);
  if (!record) throw new AppError("Experiencia no encontrada", 404);
  return record;
}

export const experiencesService = {
  listByArtist: (artistProfileId: string) => experiencesRepository.listByArtist(artistProfileId),
  async create(artistProfileId: string, input: ExperienceInput, user: AuthUser) {
    await assertManage(user, artistProfileId);
    return experiencesRepository.create(artistProfileId, input);
  },
  async update(id: string, input: ExperienceUpdateInput, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return experiencesRepository.update(id, input);
  },
  async remove(id: string, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return experiencesRepository.softDelete(id);
  }
};
