import { homeRepository } from "./home.repository";

export const homeService = {
  get: (limit: number) => homeRepository.get(limit)
};
