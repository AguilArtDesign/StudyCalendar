import bcrypt from "bcrypt";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../config/database.js";
import { AppError } from "../utils/app-error.js";
import { sendPasswordResetEmail, sendVerificationEmail } from "./mail.service.js";

const PASSWORD_ROUNDS = 12;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1_000;
const PASSWORD_RESET_TTL_MS = 30 * 60 * 1_000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function createSingleUseToken(
  userId: string,
  type: "EMAIL_VERIFICATION" | "PASSWORD_RESET",
  ttlMs: number,
) {
  const token = randomBytes(32).toString("base64url");

  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, type, usedAt: null } }),
    prisma.authToken.create({
      data: {
        userId,
        type,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + ttlMs),
      },
    }),
  ]);

  return token;
}

export async function deliverVerificationEmail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, firstName: true, email: true, emailVerified: true },
  });

  if (!user) throw new AppError("Usuario no encontrado", 404);
  if (user.emailVerified) return { alreadyVerified: true };

  const token = await createSingleUseToken(user.id, "EMAIL_VERIFICATION", VERIFICATION_TTL_MS);
  await sendVerificationEmail({ to: user.email, firstName: user.firstName, token });
  return { alreadyVerified: false };
}

export async function verifyEmailToken(rawToken: string) {
  const now = new Date();
  const tokenHash = hashToken(rawToken);

  return prisma.$transaction(async (transaction) => {
    const token = await transaction.authToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, type: true, expiresAt: true, usedAt: true },
    });

    if (!token || token.type !== "EMAIL_VERIFICATION" || token.usedAt || token.expiresAt <= now) {
      throw new AppError("El enlace de verificación no es válido o ya venció", 400);
    }

    const claimed = await transaction.authToken.updateMany({
      where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });

    if (claimed.count === 0) throw new AppError("El enlace de verificación ya fue utilizado", 400);

    const user = await transaction.user.update({
      where: { id: token.userId },
      data: { emailVerified: true, emailVerifiedAt: now },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await transaction.authToken.updateMany({
      where: { userId: token.userId, type: "EMAIL_VERIFICATION", usedAt: null },
      data: { usedAt: now },
    });

    return user;
  });
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, firstName: true, email: true },
  });

  if (!user) return;

  const token = await createSingleUseToken(user.id, "PASSWORD_RESET", PASSWORD_RESET_TTL_MS);
  await sendPasswordResetEmail({ to: user.email, firstName: user.firstName, token });
}

export async function resetPassword(rawToken: string, password: string) {
  const now = new Date();
  const tokenHash = hashToken(rawToken);
  const passwordHash = await bcrypt.hash(password, PASSWORD_ROUNDS);

  await prisma.$transaction(async (transaction) => {
    const token = await transaction.authToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, type: true, expiresAt: true, usedAt: true },
    });

    if (!token || token.type !== "PASSWORD_RESET" || token.usedAt || token.expiresAt <= now) {
      throw new AppError("El enlace de recuperación no es válido o ya venció", 400);
    }

    const claimed = await transaction.authToken.updateMany({
      where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });

    if (claimed.count === 0) throw new AppError("El enlace de recuperación ya fue utilizado", 400);

    await transaction.user.update({ where: { id: token.userId }, data: { passwordHash } });
    await transaction.authToken.updateMany({
      where: { userId: token.userId, type: "PASSWORD_RESET", usedAt: null },
      data: { usedAt: now },
    });
  });
}
