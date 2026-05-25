import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { socialLinksRepository } from "./social-links.repository";
import type { SocialLinkInput, SocialLinkUpdateInput } from "./social-links.schemas";

async function assertManage(user: AuthUser, artistProfileId: string) {
  if (!(await canManageArtistProfile(user, artistProfileId))) {
    throw new AppError("No puedes gestionar esta red social", 403);
  }
}

async function getRecord(id: string) {
  const record = await socialLinksRepository.findById(id);
  if (!record) throw new AppError("Red social no encontrada", 404);
  return record;
}

export const socialLinksService = {
  listByArtist: (artistProfileId: string) => socialLinksRepository.listByArtist(artistProfileId),
  async create(artistProfileId: string, input: SocialLinkInput, user: AuthUser) {
    await assertManage(user, artistProfileId);
    return socialLinksRepository.create(artistProfileId, input);
  },
  async update(id: string, input: SocialLinkUpdateInput, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return socialLinksRepository.update(id, input);
  },
  async remove(id: string, user: AuthUser) {
    const record = await getRecord(id);
    await assertManage(user, record.artistProfileId);
    return socialLinksRepository.softDelete(id);
  }
};
