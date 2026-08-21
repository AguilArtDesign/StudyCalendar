import { env } from "../config/env.js";
import { processDueReminders } from "./notification.service.js";

let isProcessing = false;

async function runReminderCycle() {
  if (isProcessing) return;
  isProcessing = true;

  try {
    await processDueReminders();
  } catch (error: unknown) {
    process.stderr.write(`Falló el procesamiento de recordatorios: ${error instanceof Error ? error.message : "error desconocido"}\n`);
  } finally {
    isProcessing = false;
  }
}

export function startReminderProcessor() {
  void runReminderCycle();
  const timer = setInterval(() => void runReminderCycle(), env.reminderProcessIntervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
