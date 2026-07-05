// TS mirror of the model in server/prisma/schema.prisma (SPEC §3).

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
export type Unit = (typeof UNITS)[number];

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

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
export type Category = (typeof CATEGORIES)[number];

export type Source = "MANUAL" | "AI";

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  name: string;
  quantity: number;
  unit: Unit;
}

export interface Recipe {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  photoUrl: string | null;
  servings: number;
  prepMinutes: number;
  difficulty: Difficulty;
  category: Category;
  tags: string[];
  source: Source;
  steps: string[];
  ingredients: RecipeIngredient[];
  createdAt: string;
}

// Body sent on create/edit (mirror of recipeInput on the backend).
export interface IngredientInput {
  name: string;
  quantity: number;
  unit: Unit;
}

export interface RecipeInput {
  title: string;
  description?: string;
  photoUrl?: string;
  servings: number;
  prepMinutes: number;
  difficulty: Difficulty;
  category: Category;
  tags: string[];
  source?: Source;
  steps: string[];
  ingredients: IngredientInput[];
}

export interface PantryItem {
  id: string;
  userId: string;
  name: string;
  quantity: number | null;
  unit: Unit | null;
}

export interface PantryInput {
  name: string;
  quantity?: number | null;
  unit?: Unit | null;
}

// Bulgarian labels for the UI.
export const UNIT_LABELS: Record<Unit, string> = {
  G: "г",
  KG: "кг",
  ML: "мл",
  L: "л",
  TSP: "ч.л.",
  TBSP: "с.л.",
  CUP: "чаша",
  PCS: "бр.",
  TO_TASTE: "на вкус",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: "Лесно",
  MEDIUM: "Средно",
  HARD: "Трудно",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  BREAKFAST: "Закуска",
  MAIN: "Основно",
  SALAD: "Салата",
  SOUP: "Супа",
  DESSERT: "Десерт",
  DRINK: "Напитка",
  APPETIZER: "Разядка",
  SIDE: "Гарнитура",
};
