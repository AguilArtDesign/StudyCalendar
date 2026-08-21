import { z } from "zod";

export const notificationIdParamsSchema = z.strictObject({
  id: z.uuid("El identificador de la notificacion no es valido"),
});

export type NotificationIdParams = z.infer<typeof notificationIdParamsSchema>;
