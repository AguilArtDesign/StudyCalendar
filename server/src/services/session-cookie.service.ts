import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";
import { AUTH_COOKIE_NAME, SESSION_MAX_AGE_MS } from "./token.service.js";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
  path: "/",
};

export function setSessionCookie(response: Response, token: string): void {
  response.cookie(AUTH_COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function clearSessionCookie(response: Response): void {
  response.clearCookie(AUTH_COOKIE_NAME, baseCookieOptions);
}
