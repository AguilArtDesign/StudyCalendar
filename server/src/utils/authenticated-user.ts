import type { Request } from "express";
import type { AuthUser } from "../types/auth.js";
import { AppError } from "./app-error.js";

export function authenticatedUser(request: Request): AuthUser {
  if (!request.authUser) {
    throw new AppError("Debes iniciar sesión", 401);
  }

  return request.authUser;
}

export function authenticatedUserId(request: Request): string {
  return authenticatedUser(request).id;
}
