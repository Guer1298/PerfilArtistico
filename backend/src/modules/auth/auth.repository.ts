import { prisma } from "../../prisma/client";
import type { RegisterInput } from "./auth.schemas";

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: {
        artistProfile: {
          select: { id: true }
        }
      }
    });
  },

  findById(id: string) {
    return prisma.user.findFirst({
      where: {
        id,
        deletedAt: null
      },
      include: {
        artistProfile: {
          select: { id: true }
        }
      }
    });
  },

  create(input: RegisterInput & { passwordHash: string }) {
    return prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        displayName: input.displayName ?? `${input.firstName} ${input.lastName}`,
        role: input.role,
        city: input.city,
        country: input.country ?? "Colombia"
      },
      include: {
        artistProfile: {
          select: { id: true }
        }
      }
    });
  },

  updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
      include: {
        artistProfile: {
          select: { id: true }
        }
      }
    });
  }
};
