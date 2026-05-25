import { managersService } from "../managers/managers.service";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { dashboardRepository } from "./dashboard.repository";

export const dashboardService = {
  platform(user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No autorizado", 403);
    return dashboardRepository.platform();
  },
  artist(user: AuthUser) {
    if (!user.artistProfileId) throw new AppError("No tienes perfil artistico", 404);
    return dashboardRepository.artist(user.artistProfileId);
  },
  manager(user: AuthUser) {
    return managersService.dashboard(user);
  }
};
