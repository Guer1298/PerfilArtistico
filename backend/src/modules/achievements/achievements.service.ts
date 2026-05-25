import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { achievementsRepository } from "./achievements.repository";
import type { AchievementInput, AchievementUpdateInput } from "./achievements.schemas";

async function assertManage(user: AuthUser, artistProfileId: string) {
  if (!(await canManageArtistProfile(user, artistProfileId))) {
    throw new AppError("No puedes gestionar este logro", 403);
  }
}

async function getRecord(id: string) {
  const record = await achievementsRepository.findById(id);
  if (!record) throw new AppError("Logro no encontrado", 404);
  return record;
}

export const achievementsService = {
  listByArtist: (artistProfileId: string) => achievementsRepository.listByArtist(artistProfileId),
  async create(artistProfileId: string, input: AchievementInput, user: AuthUser) {
    await assertManage(user, artistProfileId);
    return achievementsRepository.create(artistProfileId, input);
  },
  async update(id: string, input: AchievementUpdateInput, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return achievementsRepository.update(id, input);
  },
  async remove(id: string, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return achievementsRepository.softDelete(id);
  }
};
