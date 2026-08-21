import { z } from "zod";

const emailSchema = z
  .email("Ingresa un correo válido")
  .max(191, "El correo es demasiado largo")
  .transform((email) => email.trim().toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(64, "La contraseña no puede superar 64 caracteres")
  .regex(/[a-z]/, "Incluye al menos una letra minúscula")
  .regex(/[A-Z]/, "Incluye al menos una letra mayúscula")
  .regex(/[0-9]/, "Incluye al menos un número");

const nameSchema = z
  .string()
  .trim()
  .min(2, "Debe tener al menos 2 caracteres")
  .max(100, "No puede superar 100 caracteres")
  .regex(/^[\p{L}\p{M} .'-]+$/u, "Contiene caracteres no permitidos");

export const registerSchema = z
  .object({
    firstName: nameSchema,
    lastName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  })
  .transform(({ confirmPassword: _confirmPassword, ...data }) => data);

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1, "Ingresa tu contraseña").max(64),
  })
  .strict();

export const emailRequestSchema = z.strictObject({ email: emailSchema });

export const tokenSchema = z.strictObject({
  token: z.string().trim().min(32, "El token no es válido").max(200, "El token no es válido"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(32, "El token no es válido").max(200, "El token no es válido"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  })
  .transform(({ confirmPassword: _confirmPassword, ...data }) => data);

export type RegisterInput = z.output<typeof registerSchema>;
export type LoginInput = z.output<typeof loginSchema>;
export type EmailRequestInput = z.output<typeof emailRequestSchema>;
export type TokenInput = z.output<typeof tokenSchema>;
export type ResetPasswordInput = z.output<typeof resetPasswordSchema>;
