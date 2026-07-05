import { GoogleGenAI, Type } from "@google/genai";
import type { Schema } from "@google/genai";
import { z } from "zod";
import { recipeAI, UNITS, DIFFICULTIES, CATEGORIES } from "../schemas/recipe";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

// AI output + a short English description for image generation (imagePrompt).
// imagePrompt is optional with a fallback so a miss doesn't fail the recipe.
const recipeAIFull = recipeAI.extend({ imagePrompt: z.string().optional() });
export type RecipeAIFull = z.infer<typeof recipeAIFull>;

// Lazy client — so importing doesn't blow up if the key is missing (e.g.
// starting without AI). Throws a clear error only on actual use.
let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Липсва GEMINI_API_KEY в server/.env");
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    servings: { type: Type.INTEGER },
    prepMinutes: { type: Type.INTEGER },
    difficulty: { type: Type.STRING, enum: [...DIFFICULTIES] },
    category: { type: Type.STRING, enum: [...CATEGORIES] },
    imagePrompt: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    steps: { type: Type.ARRAY, items: { type: Type.STRING } },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          unit: { type: Type.STRING, enum: [...UNITS] },
        },
        required: ["name", "quantity", "unit"],
      },
    },
  },
  required: [
    "title",
    "servings",
    "prepMinutes",
    "difficulty",
    "category",
    "imagePrompt",
    "tags",
    "steps",
    "ingredients",
  ],
};

function buildPrompt(
  prompt: string,
  pantryNames: string[],
  fixHint?: string,
): string {
  const pantryLine = pantryNames.length
    ? `Използвай предимно тези налични продукти: ${pantryNames.join(", ")}.`
    : "";
  const fixLine = fixHint
    ? `\nПредишният ти отговор беше невалиден: ${fixHint}. Върни коригиран JSON, който точно спазва схемата.`
    : "";
  return [
    "Ти си кулинарен асистент. Върни ЕДНА рецепта по подадената схема.",
    "Всички текстове (заглавие, съставки, стъпки, тагове) са на български.",
    "Използвай 3–5 кратки, различни тага без повторения и синоними " +
      "(напр. не слагай едновременно пиле и пилешко месо — избери едно).",
    "Задай подходяща category (тип ястие) от изброените стойности в схемата.",
    "imagePrompt: кратко описание НА АНГЛИЙСКИ на готовото ястие за снимка, " +
      "напр. 'a bowl of creamy chicken soup with lemon and rice, garnished " +
      "with fresh parsley, on a rustic table'. Бъди конкретен за вида на ястието.",
    pantryLine,
    "Не добавяй никакъв текст извън JSON.",
    fixLine,
    `\nЗаявка: ${prompt}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function callGemini(contents: string): Promise<string> {
  const res = await getClient().models.generateContent({
    model: MODEL,
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });
  return res.text ?? "";
}

/**
 * Generates a recipe with Gemini (structured output) and validates it with Zod.
 * On invalid output it does ONE retry, sending the error back to the model (SPEC §4.2).
 */
export async function generateRecipe(
  prompt: string,
  pantryNames: string[],
): Promise<RecipeAIFull> {
  const attempt = async (fixHint?: string) => {
    const raw = await callGemini(buildPrompt(prompt, pantryNames, fixHint));
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return { ok: false as const, error: "невалиден JSON" };
    }
    const parsed = recipeAIFull.safeParse(json);
    if (parsed.success) return { ok: true as const, data: parsed.data };
    return {
      ok: false as const,
      error: JSON.stringify(parsed.error.flatten().fieldErrors),
    };
  };

  const first = await attempt();
  if (first.ok) return first.data;

  const second = await attempt(first.error);
  if (second.ok) return second.data;

  throw new Error(`AI върна невалидна рецепта след retry: ${second.error}`);
}
