import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = dirname(fileURLToPath(import.meta.url));

config({ path: resolve(currentDirectory, "../../../.env"), quiet: true });

const parsedPort = Number(process.env.PORT ?? 3000);
const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;
const nodeEnv = process.env.NODE_ENV ?? "development";
const parsedSmtpPort = Number(process.env.SMTP_PORT ?? 587);
const parsedReminderInterval = Number(process.env.REMINDER_PROCESS_INTERVAL_MS ?? 60_000);
const parsedTrustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 1);
const parsedShutdownTimeout = Number(process.env.SHUTDOWN_TIMEOUT_MS ?? 10_000);

if (!["development", "test", "production"].includes(nodeEnv)) {
  throw new Error("NODE_ENV debe ser development, test o production");
}

if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65_535) {
  throw new Error("PORT debe ser un número de puerto válido");
}

if (!databaseUrl) {
  throw new Error("DATABASE_URL es obligatoria");
}

const databaseProtocol = new URL(databaseUrl).protocol;

if (databaseProtocol !== "mysql:" && databaseProtocol !== "mariadb:") {
  throw new Error("DATABASE_URL debe usar el protocolo mysql:// o mariadb://");
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET debe tener al menos 32 caracteres");
}

if (nodeEnv === "production" && (
  jwtSecret.length < 48
  || /replace-with|change-me|generate-a-random|example/i.test(jwtSecret)
)) {
  throw new Error("JWT_SECRET debe ser un valor aleatorio de al menos 48 caracteres en producción");
}

if (!Number.isInteger(parsedSmtpPort) || parsedSmtpPort <= 0 || parsedSmtpPort > 65_535) {
  throw new Error("SMTP_PORT debe ser un número de puerto válido");
}

if (!Number.isInteger(parsedReminderInterval) || parsedReminderInterval < 15_000) {
  throw new Error("REMINDER_PROCESS_INTERVAL_MS debe ser de al menos 15000 ms");
}

if (!Number.isInteger(parsedTrustProxyHops) || parsedTrustProxyHops < 1 || parsedTrustProxyHops > 3) {
  throw new Error("TRUST_PROXY_HOPS debe ser un entero entre 1 y 3");
}

if (!Number.isInteger(parsedShutdownTimeout) || parsedShutdownTimeout < 1_000 || parsedShutdownTimeout > 60_000) {
  throw new Error("SHUTDOWN_TIMEOUT_MS debe estar entre 1000 y 60000 ms");
}

const smtpSecureValue = process.env.SMTP_SECURE ?? "false";
if (smtpSecureValue !== "true" && smtpSecureValue !== "false") {
  throw new Error("SMTP_SECURE debe ser true o false");
}

const smtpUser = process.env.SMTP_USER?.trim();
const smtpPassword = process.env.SMTP_PASSWORD;
const smtpHost = process.env.SMTP_HOST?.trim() || null;
const smtpFrom = process.env.SMTP_FROM?.trim() || "Study Organizer <no-reply@study-organizer.local>";

if (Boolean(smtpUser) !== Boolean(smtpPassword)) {
  throw new Error("SMTP_USER y SMTP_PASSWORD deben configurarse juntos");
}

function parsePublicUrl(value: string, variableName: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variableName} debe ser una URL válida`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${variableName} debe utilizar http:// o https://`);
  }

  if (nodeEnv === "production" && url.protocol !== "https:") {
    throw new Error(`${variableName} debe utilizar https:// en producción`);
  }

  return url.origin;
}

const appUrl = parsePublicUrl(process.env.APP_URL ?? `http://localhost:${parsedPort}`, "APP_URL");
const frontendUrl = parsePublicUrl(process.env.FRONTEND_URL ?? "http://localhost:5173", "FRONTEND_URL");

if (nodeEnv === "production" && !smtpHost) {
  throw new Error("SMTP_HOST es obligatorio en producción");
}

export const env = {
  databaseUrl,
  isProduction: nodeEnv === "production",
  jwtSecret,
  nodeEnv,
  port: parsedPort,
  appUrl,
  frontendUrl,
  trustProxyHops: parsedTrustProxyHops,
  shutdownTimeoutMs: parsedShutdownTimeout,
  reminderProcessIntervalMs: parsedReminderInterval,
  smtp: {
    host: smtpHost,
    port: parsedSmtpPort,
    secure: smtpSecureValue === "true",
    user: smtpUser || null,
    password: smtpPassword || null,
    from: smtpFrom,
  },
} as const;
