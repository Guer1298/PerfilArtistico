import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import type { ListUsersQuery, UpdateUserInput } from "./users.schemas";
import { usersRepository } from "./users.repository";

export const usersService = {
  async list(query: ListUsersQuery) {
    const pagination = getPagination(query);
    const result = await usersRepository.list(query, pagination);

    return {
      items: result.items,
      meta: buildPaginationMeta(pagination.page, pagination.limit, result.total)
    };
  },

  async getById(id: string) {
    const user = await usersRepository.findById(id);
    if (!user) {
      throw new AppError("Usuario no encontrado", 404);
    }

    return user;
  },

  async update(id: string, input: UpdateUserInput) {
    await this.getById(id);
    return usersRepository.update(id, input);
  },

  async updateStatus(id: string, status: "ACTIVE" | "SUSPENDED" | "ARCHIVED") {
    await this.getById(id);
    return usersRepository.updateStatus(id, status);
  },

  async softDelete(id: string) {
    await this.getById(id);
    return usersRepository.softDelete(id);
  }
};
