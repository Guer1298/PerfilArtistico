import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { educationRepository } from "./education.repository";
import type { EducationInput, EducationUpdateInput } from "./education.schemas";

async function assertManage(user: AuthUser, artistProfileId: string) {
  if (!(await canManageArtistProfile(user, artistProfileId))) {
    throw new AppError("No puedes gestionar esta formacion", 403);
  }
}

async function getRecord(id: string) {
  const record = await educationRepository.findById(id);
  if (!record) throw new AppError("Formacion no encontrada", 404);
  return record;
}

export const educationService = {
  listByArtist: (artistProfileId: string) => educationRepository.listByArtist(artistProfileId),
  async create(artistProfileId: string, input: EducationInput, user: AuthUser) {
    await assertManage(user, artistProfileId);
    return educationRepository.create(artistProfileId, input);
  },
  async update(id: string, input: EducationUpdateInput, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return educationRepository.update(id, input);
  },
  async remove(id: string, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return educationRepository.softDelete(id);
  }
};
