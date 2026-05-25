import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import type { CreateServiceInput, UpdateServiceInput } from "./services.schemas";
import { servicesRepository } from "./services.repository";

async function assertCanManage(user: AuthUser, artistProfileId: string) {
  if (!(await canManageArtistProfile(user, artistProfileId))) {
    throw new AppError("No puedes gestionar los servicios de este artista", 403);
  }
}

async function getService(id: string) {
  const service = await servicesRepository.findById(id);
  if (!service) {
    throw new AppError("Servicio no encontrado", 404);
  }
  return service;
}

export const servicesService = {
  listByArtist: (artistProfileId: string) => servicesRepository.listByArtist(artistProfileId),

  async create(artistProfileId: string, input: CreateServiceInput, user: AuthUser) {
    await assertCanManage(user, artistProfileId);
    return servicesRepository.create(artistProfileId, input);
  },

  async update(id: string, input: UpdateServiceInput, user: AuthUser) {
    const service = await getService(id);
    await assertCanManage(user, service.artistProfileId);
    return servicesRepository.update(id, input);
  },

  async remove(id: string, user: AuthUser) {
    const service = await getService(id);
    await assertCanManage(user, service.artistProfileId);
    return servicesRepository.softDelete(id);
  }
};
