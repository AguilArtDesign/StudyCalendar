import { z } from "zod";

const subjectName = z
  .string()
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(120, "El nombre no puede superar 120 caracteres");

const subjectColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Selecciona un color hexadecimal valido")
  .transform((color) => color.toUpperCase());

export const subjectIdParamsSchema = z.strictObject({
  id: z.uuid("El identificador de la materia no es valido"),
});

export const createSubjectSchema = z.strictObject({
  name: subjectName,
  color: subjectColor,
});

export const updateSubjectSchema = z
  .strictObject({
    name: subjectName.optional(),
    color: subjectColor.optional(),
  })
  .refine((input) => input.name !== undefined || input.color !== undefined, {
    message: "Envia al menos un campo para actualizar",
  });

export type SubjectIdParams = z.infer<typeof subjectIdParamsSchema>;
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
