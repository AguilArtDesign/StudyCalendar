import { app } from "./app.js";
import { prisma } from "./config/database.js";
import { env } from "./config/env.js";
import { startReminderProcessor } from "./services/reminder-processor.service.js";
import { verifySmtpConnection } from "./services/mail.service.js";

const server = app.listen(env.port, () => {
  process.stdout.write(`API disponible en el puerto ${env.port}\n`);
});
server.requestTimeout = 30_000;
server.headersTimeout = 35_000;
server.keepAliveTimeout = 5_000;

const stopReminderProcessor = startReminderProcessor();
void verifySmtpConnection()
  .then(({ mode }) => process.stdout.write(`Correo configurado en modo ${mode === "smtp" ? "SMTP" : "vista previa local"}\n`))
  .catch((error: unknown) => {
    process.stderr.write(`No fue posible conectar con SMTP: ${error instanceof Error ? error.message : "error desconocido"}\n`);
  });

let isShuttingDown = false;

const shutdown = (reason: string, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  process.stdout.write(`Cerrando servidor (${reason})\n`);
  stopReminderProcessor();

  const forceShutdown = setTimeout(() => {
    process.stderr.write("Cierre forzado tras agotar el tiempo de espera\n");
    server.closeAllConnections();
    void prisma.$disconnect().finally(() => process.exit(1));
  }, env.shutdownTimeoutMs);
  forceShutdown.unref();

  server.close(() => {
    clearTimeout(forceShutdown);
    void prisma.$disconnect().finally(() => process.exit(exitCode));
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("uncaughtException", (error) => {
  process.stderr.write(`Excepción no controlada: ${error.stack ?? error.message}\n`);
  shutdown("uncaughtException", 1);
});
process.on("unhandledRejection", (reason) => {
  process.stderr.write(`Promesa rechazada no controlada: ${reason instanceof Error ? reason.stack : String(reason)}\n`);
  shutdown("unhandledRejection", 1);
});
