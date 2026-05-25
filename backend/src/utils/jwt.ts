import jwt, { type SignOptions } from "jsonwebtoken";
import { config } from "../config";
import type { AuthUser } from "../shared/types";
import { AppError } from "./AppError";

type JwtPayload = {
  sub: string;
  email: string;
  role: AuthUser["role"];
};

export function signJwt(user: Pick<AuthUser, "id" | "email" | "role">) {
  const options: SignOptions = {
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"]
  };

  return jwt.sign(
    {
      email: user.email,
      role: user.role
    },
    config.jwtSecret,
    {
      ...options,
      subject: user.id
    }
  );
}

export function verifyJwt(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (typeof decoded === "string" || !decoded.sub) {
      throw new AppError("Token invalido", 401);
    }

    return decoded as JwtPayload;
  } catch {
    throw new AppError("Sesion invalida o expirada", 401);
  }
}
