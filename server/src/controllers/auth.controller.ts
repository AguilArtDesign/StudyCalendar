import type { RequestHandler } from "express";
import { authenticateUser, registerUser } from "../services/auth.service.js";
import { clearSessionCookie, setSessionCookie } from "../services/session-cookie.service.js";
import { createSessionToken } from "../services/token.service.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validators.js";
import { authenticatedUser, authenticatedUserId } from "../utils/authenticated-user.js";
import {
  deliverVerificationEmail,
  requestPasswordReset,
  resetPassword,
  verifyEmailToken,
} from "../services/auth-email.service.js";
import type { EmailRequestInput, ResetPasswordInput, TokenInput } from "../validators/auth.validators.js";

export const register: RequestHandler<Record<string, never>, unknown, RegisterInput> = async (
  request,
  response,
) => {
  const user = await registerUser(request.body);
  await deliverVerificationEmail(user.id).catch((error: unknown) => {
    process.stderr.write(`No se pudo enviar la verificación: ${error instanceof Error ? error.message : "error desconocido"}\n`);
  });
  const token = await createSessionToken(user.id);
  setSessionCookie(response, token);

  response.status(201).json({ success: true, data: { user } });
};

export const login: RequestHandler<Record<string, never>, unknown, LoginInput> = async (
  request,
  response,
) => {
  const user = await authenticateUser(request.body);
  const token = await createSessionToken(user.id);
  setSessionCookie(response, token);

  response.json({ success: true, data: { user } });
};

export const logout: RequestHandler = (_request, response) => {
  clearSessionCookie(response);
  response.json({ success: true, message: "Sesión cerrada" });
};

export const me: RequestHandler = (request, response) => {
  response.json({ success: true, data: { user: authenticatedUser(request) } });
};

export const verifyEmail: RequestHandler<Record<string, never>, unknown, TokenInput> = async (
  request,
  response,
) => {
  const user = await verifyEmailToken(request.body.token);
  response.json({ success: true, data: { user } });
};

export const resendVerification: RequestHandler = async (request, response) => {
  const result = await deliverVerificationEmail(authenticatedUserId(request));
  response.json({
    success: true,
    data: result,
    message: result.alreadyVerified ? "Tu correo ya está verificado" : "Correo de verificación enviado",
  });
};

export const forgotPassword: RequestHandler<Record<string, never>, unknown, EmailRequestInput> = async (
  request,
  response,
) => {
  await requestPasswordReset(request.body.email).catch((error: unknown) => {
    process.stderr.write(`No se pudo procesar el correo de recuperación: ${error instanceof Error ? error.message : "error desconocido"}\n`);
  });
  response.json({
    success: true,
    data: {},
    message: "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña",
  });
};

export const resetUserPassword: RequestHandler<Record<string, never>, unknown, ResetPasswordInput> = async (
  request,
  response,
) => {
  await resetPassword(request.body.token, request.body.password);
  response.json({ success: true, data: {}, message: "Contraseña actualizada correctamente" });
};
