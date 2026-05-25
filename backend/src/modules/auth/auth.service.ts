import type { User } from "@prisma/client";
import { prisma } from "../../prisma/client";
import { AppError } from "../../utils/AppError";
import { signJwt } from "../../utils/jwt";
import { hashPassword, verifyPassword } from "../../utils/password";
import type { AuthResult, SafeUser } from "./auth.types";
import type { ChangePasswordInput, LoginInput, RegisterInput } from "./auth.schemas";
import { authRepository } from "./auth.repository";

type UserWithProfile = User & {
  artistProfile?: { id: string } | null;
};

function toSafeUser(user: UserWithProfile): SafeUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: user.displayName,
    role: user.role,
    status: user.status,
    city: user.city,
    country: user.country,
    avatarUrl: user.avatarUrl,
    artistProfileId: user.artistProfile?.id ?? null,
    createdAt: user.createdAt
  };
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await authRepository.findByEmail(input.email.toLowerCase());
    if (existing) {
      throw new AppError("El correo ya esta registrado", 409);
    }

    const passwordHash = await hashPassword(input.password);
    const user = await authRepository.create({ ...input, passwordHash });
    const token = signJwt(user);

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "AUTH_REGISTER",
        entityType: "User",
        entityId: user.id
      }
    });

    return {
      user: toSafeUser(user),
      token
    };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await authRepository.findByEmail(input.email.toLowerCase());
    if (!user || user.deletedAt || user.status !== "ACTIVE") {
      throw new AppError("Credenciales invalidas", 401);
    }

    const validPassword = await verifyPassword(input.password, user.passwordHash);
    if (!validPassword) {
      throw new AppError("Credenciales invalidas", 401);
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "AUTH_LOGIN",
        entityType: "User",
        entityId: user.id
      }
    });

    return {
      user: toSafeUser(user),
      token: signJwt(user)
    };
  },

  async me(userId: string): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AppError("Usuario no encontrado", 404);
    }

    return toSafeUser(user);
  },

  async changePassword(userId: string, input: ChangePasswordInput): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AppError("Usuario no encontrado", 404);
    }

    const validPassword = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!validPassword) {
      throw new AppError("La contrasena actual no es correcta", 400);
    }

    const passwordHash = await hashPassword(input.newPassword);
    const updated = await authRepository.updatePassword(userId, passwordHash);

    await prisma.activityLog.create({
      data: {
        userId,
        action: "AUTH_CHANGE_PASSWORD",
        entityType: "User",
        entityId: userId
      }
    });

    return toSafeUser(updated);
  }
};
