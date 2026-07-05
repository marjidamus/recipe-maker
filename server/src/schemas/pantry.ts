import { z } from "zod";
import { UNITS } from "./recipe";

export const pantryInput = z.object({
  name: z.string().min(1),
  quantity: z.number().nonnegative().nullable().optional(),
  unit: z.enum(UNITS).nullable().optional(),
});

export const pantryUpdate = pantryInput.partial();

export type PantryInput = z.infer<typeof pantryInput>;
export type PantryUpdate = z.infer<typeof pantryUpdate>;
