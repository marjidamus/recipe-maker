import { z } from "zod";

export const UNITS = [
  "G",
  "KG",
  "ML",
  "L",
  "TSP",
  "TBSP",
  "CUP",
  "PCS",
  "TO_TASTE",
] as const;

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
export const SOURCES = ["MANUAL", "AI"] as const;
export const CATEGORIES = [
  "BREAKFAST",
  "MAIN",
  "SALAD",
  "SOUP",
  "DESSERT",
  "DRINK",
  "APPETIZER",
  "SIDE",
] as const;

export const ingredientInput = z.object({
  name: z.string().min(1),
  quantity: z.number(), // no .positive() — allows 0 / "to taste"
  unit: z.enum(UNITS),
});

export const recipeInput = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  photoUrl: z.string().url().optional(),
  servings: z.number().int().positive(),
  prepMinutes: z.number().int().positive(),
  difficulty: z.enum(DIFFICULTIES),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string()),
  source: z.enum(SOURCES).optional().default("MANUAL"),
  steps: z.array(z.string().min(1)).min(1),
  ingredients: z.array(ingredientInput).min(1),
});

// PATCH — all fields optional.
export const recipeUpdate = recipeInput.partial();

// Query parameters for GET /api/recipes (search + filter).
export const recipeQuery = z.object({
  q: z.string().trim().min(1).optional(),
  tags: z.string().optional(), // "vegan,dessert" -> array in the handler
  difficulty: z.enum(DIFFICULTIES).optional(),
  category: z.enum(CATEGORIES).optional(),
});

export const recipeAI = recipeInput.omit({ photoUrl: true, source: true });

// Body of POST /api/ai/generate.
export const aiGenerateInput = z.object({
  prompt: z.string().trim().min(3),
  usePantry: z.boolean().optional().default(false),
});

export type RecipeInput = z.infer<typeof recipeInput>;
export type RecipeUpdate = z.infer<typeof recipeUpdate>;
export type RecipeQuery = z.infer<typeof recipeQuery>;
export type RecipeAI = z.infer<typeof recipeAI>;
export type AIGenerateInput = z.infer<typeof aiGenerateInput>;
