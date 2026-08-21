import type { RequestHandler } from "express";
import { findAuthUserById } from "../services/auth.service.js";
import { AUTH_COOKIE_NAME, verifySessionToken } from "../services/token.service.js";
import { AppError } from "../utils/app-error.js";

export const authenticate: RequestHandler = async (request, _response, next) => {
  const token = request.cookies[AUTH_COOKIE_NAME] as unknown;

  if (typeof token !== "string" || token.length === 0) {
    next(new AppError("Debes iniciar sesión", 401));
    return;
  }

  try {
    const userId = await verifySessionToken(token);
    const user = await findAuthUserById(userId);

    if (!user) {
      next(new AppError("Debes iniciar sesión", 401));
      return;
    }

    request.authUser = user;
    next();
  } catch {
    next(new AppError("Debes iniciar sesión", 401));
  }
};
