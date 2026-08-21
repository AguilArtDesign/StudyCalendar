import { z } from "zod";

const MAX_CALENDAR_RANGE_MS = 370 * 24 * 60 * 60 * 1_000;

const taskTitle = z
  .string()
  .trim()
  .min(2, "El titulo debe tener al menos 2 caracteres")
  .max(200, "El titulo no puede superar 200 caracteres");

const optionalDescription = z
  .union([z.string().trim().max(5_000, "La descripcion no puede superar 5000 caracteres"), z.null()])
  .transform((value) => value === "" ? null : value);

const optionalColor = z.union([
  z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Selecciona un color hexadecimal valido")
    .transform((color) => color.toUpperCase()),
  z.null(),
]);

const optionalSubjectId = z.union([z.uuid("La materia seleccionada no es valida"), z.null()]);
const taskDate = z.iso.datetime({
  offset: true,
  error: "La fecha debe incluir una zona horaria valida",
});

const reminderMinutes = z
  .array(z.union([z.literal(0), z.literal(15), z.literal(30), z.literal(60), z.literal(1_440)]))
  .max(5, "Selecciona como maximo cinco recordatorios")
  .refine((values) => new Set(values).size === values.length, "No repitas recordatorios");

const taskFields = {
  title: taskTitle,
  description: optionalDescription,
  subjectId: optionalSubjectId,
  startDate: taskDate,
  endDate: taskDate,
  allDay: z.boolean(),
  color: optionalColor,
  status: z.enum(["PENDING", "COMPLETED"]),
  priority: z.union([z.enum(["LOW", "MEDIUM", "HIGH"]), z.null()]),
  reminderMinutes,
};

function hasValidDateOrder(input: { startDate?: string | undefined; endDate?: string | undefined }) {
  if (!input.startDate || !input.endDate) return true;
  return new Date(input.endDate).getTime() > new Date(input.startDate).getTime();
}

export const taskIdParamsSchema = z.strictObject({
  id: z.uuid("El identificador de la tarea no es valido"),
});

export const taskRangeQuerySchema = z
  .strictObject({
    start: taskDate,
    end: taskDate,
  })
  .refine((input) => new Date(input.end).getTime() > new Date(input.start).getTime(), {
    message: "El final del rango debe ser posterior al inicio",
    path: ["end"],
  })
  .refine(
    (input) => new Date(input.end).getTime() - new Date(input.start).getTime() <= MAX_CALENDAR_RANGE_MS,
    {
      message: "El rango del calendario no puede superar 370 dias",
      path: ["end"],
    },
  );

export const createTaskSchema = z
  .strictObject({
    ...taskFields,
    description: taskFields.description.optional().default(null),
    subjectId: taskFields.subjectId.optional().default(null),
    color: taskFields.color.optional().default(null),
    status: taskFields.status.optional().default("PENDING"),
    priority: taskFields.priority.optional().default(null),
    reminderMinutes: taskFields.reminderMinutes.optional().default([]),
  })
  .refine(hasValidDateOrder, {
    message: "La fecha de finalizacion debe ser posterior al inicio",
    path: ["endDate"],
  });

export const updateTaskSchema = z
  .strictObject({
    title: taskFields.title.optional(),
    description: taskFields.description.optional(),
    subjectId: taskFields.subjectId.optional(),
    startDate: taskFields.startDate.optional(),
    endDate: taskFields.endDate.optional(),
    allDay: taskFields.allDay.optional(),
    color: taskFields.color.optional(),
    status: taskFields.status.optional(),
    priority: taskFields.priority.optional(),
    reminderMinutes: taskFields.reminderMinutes.optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: "Envia al menos un campo para actualizar",
  })
  .refine(hasValidDateOrder, {
    message: "La fecha de finalizacion debe ser posterior al inicio",
    path: ["endDate"],
  });

export type TaskIdParams = z.infer<typeof taskIdParamsSchema>;
export type TaskRangeQuery = z.infer<typeof taskRangeQuerySchema>;
export type CreateTaskInput = z.output<typeof createTaskSchema>;
export type UpdateTaskInput = z.output<typeof updateTaskSchema>;
