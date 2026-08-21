import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

const JWT_ISSUER = "study-organizer-api";
const JWT_AUDIENCE = "study-organizer-client";
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const secretKey = new TextEncoder().encode(env.jwtSecret);

export const AUTH_COOKIE_NAME = env.isProduction ? "__Host-study_session" : "study_session";
export const SESSION_MAX_AGE_MS = SESSION_DURATION_SECONDS * 1000;

export function createSessionToken(userId: string): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, secretKey, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    algorithms: ["HS256"],
  });

  if (!payload.sub) {
    throw new AppError("Invalid session", 401);
  }

  return payload.sub;
}
