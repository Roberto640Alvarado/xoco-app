import { z } from "zod";

// Mismas reglas que CreateApiKeyDto en la API. La duración se escribe como
// texto: vacío significa que la llave no vence.
export const createApiKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(60, "El nombre puede tener hasta 60 caracteres."),
  durationDays: z
    .string()
    .trim()
    .regex(/^\d*$/, "La duración debe ser un número entero de días.")
    .refine((value) => value === "" || (Number(value) >= 1 && Number(value) <= 3650), {
      message: "La duración debe ser de 1 a 3650 días.",
    }),
});

export type CreateApiKeyFormValues = z.infer<typeof createApiKeySchema>;
