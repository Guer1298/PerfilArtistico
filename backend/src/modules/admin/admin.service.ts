import { adminRepository } from "./admin.repository";

export const adminService = {
  settings: () => adminRepository.settings(),
  activity: () => adminRepository.activity()
};
