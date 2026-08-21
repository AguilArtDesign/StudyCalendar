import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const smtpEnabled = Boolean(env.smtp.host);

const transporter = smtpEnabled
  ? nodemailer.createTransport({
      host: env.smtp.host ?? undefined,
      port: env.smtp.port,
      secure: env.smtp.secure,
      ...(env.smtp.user && env.smtp.password
        ? { auth: { user: env.smtp.user, pass: env.smtp.password } }
        : {}),
    })
  : nodemailer.createTransport({ jsonTransport: true });

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function sendMail(input: { to: string; subject: string; text: string; html: string; previewUrl?: string }) {
  if (env.isProduction && !smtpEnabled) {
    throw new Error("SMTP no está configurado en producción");
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });

  if (!smtpEnabled && !env.isProduction) {
    process.stdout.write(`[correo local] ${input.subject} -> ${input.to}${input.previewUrl ? ` | ${input.previewUrl}` : ""}\n`);
  }
}

function actionEmail(input: {
  greeting: string;
  description: string;
  actionLabel: string;
  actionUrl: string;
  expiration: string;
}) {
  const safeUrl = escapeHtml(input.actionUrl);
  return `<!doctype html>
<html lang="es"><body style="margin:0;background:#f6f7fb;font-family:Inter,Arial,sans-serif;color:#16181d">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 16px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:auto;background:#fff;border:1px solid #e4e7ec;border-radius:16px">
      <tr><td style="padding:32px">
        <p style="margin:0 0 20px;font-weight:700;color:#5d36d8">Study Organizer</p>
        <h1 style="margin:0 0 12px;font-size:24px">${escapeHtml(input.greeting)}</h1>
        <p style="margin:0 0 24px;line-height:1.6;color:#505563">${escapeHtml(input.description)}</p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#6d4aff;color:#fff;text-decoration:none;font-weight:600">${escapeHtml(input.actionLabel)}</a>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#737987">${escapeHtml(input.expiration)} Si no solicitaste este correo, puedes ignorarlo.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export function sendVerificationEmail(input: { to: string; firstName: string; token: string }) {
  const actionUrl = new URL("/verify-email", env.frontendUrl);
  actionUrl.searchParams.set("token", input.token);
  const description = "Confirma tu dirección de correo para completar la verificación de tu cuenta.";

  return sendMail({
    to: input.to,
    subject: "Verifica tu cuenta de Study Organizer",
    text: `Hola ${input.firstName}. ${description} Abre este enlace: ${actionUrl.toString()} El enlace vence en 24 horas.`,
    html: actionEmail({
      greeting: `Hola, ${input.firstName}`,
      description,
      actionLabel: "Verificar correo",
      actionUrl: actionUrl.toString(),
      expiration: "Este enlace vence en 24 horas.",
    }),
    previewUrl: actionUrl.toString(),
  });
}

export function sendPasswordResetEmail(input: { to: string; firstName: string; token: string }) {
  const actionUrl = new URL("/reset-password", env.frontendUrl);
  actionUrl.searchParams.set("token", input.token);
  const description = "Recibimos una solicitud para cambiar la contraseña de tu cuenta.";

  return sendMail({
    to: input.to,
    subject: "Restablece tu contraseña de Study Organizer",
    text: `Hola ${input.firstName}. ${description} Abre este enlace: ${actionUrl.toString()} El enlace vence en 30 minutos.`,
    html: actionEmail({
      greeting: `Hola, ${input.firstName}`,
      description,
      actionLabel: "Crear nueva contraseña",
      actionUrl: actionUrl.toString(),
      expiration: "Este enlace vence en 30 minutos.",
    }),
    previewUrl: actionUrl.toString(),
  });
}

export function sendTaskReminderEmail(input: {
  to: string;
  firstName: string;
  taskTitle: string;
  taskStartDate: Date;
  message: string;
}) {
  const calendarUrl = new URL("/calendar", env.frontendUrl);
  calendarUrl.searchParams.set("date", input.taskStartDate.toISOString().slice(0, 10));
  const safeTitle = escapeHtml(input.taskTitle);
  const safeMessage = escapeHtml(input.message);

  return sendMail({
    to: input.to,
    subject: `Recordatorio: ${input.taskTitle}`.slice(0, 200),
    text: `Hola ${input.firstName}. ${input.message} Ver calendario: ${calendarUrl.toString()}`,
    html: `<!doctype html><html lang="es"><body style="margin:0;background:#f6f7fb;font-family:Inter,Arial,sans-serif;color:#16181d"><div style="max-width:560px;margin:32px auto;padding:32px;background:#fff;border:1px solid #e4e7ec;border-radius:16px"><p style="font-weight:700;color:#5d36d8">Study Organizer</p><h1 style="font-size:24px">${safeTitle}</h1><p style="line-height:1.6;color:#505563">${safeMessage}</p><a href="${escapeHtml(calendarUrl.toString())}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#6d4aff;color:#fff;text-decoration:none;font-weight:600">Abrir calendario</a></div></body></html>`,
    previewUrl: calendarUrl.toString(),
  });
}

export async function verifySmtpConnection() {
  if (!smtpEnabled) return { mode: "local-preview" as const };
  await transporter.verify();
  return { mode: "smtp" as const };
}
