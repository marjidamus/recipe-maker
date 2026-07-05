import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/asyncHandler";
import { aiGenerateInput } from "../schemas/recipe";
import { generateRecipe } from "../lib/gemini";
import { generateDishImage } from "../lib/image";
import { uploadImageDataUri } from "../lib/cloudinary";

const router = Router();

// POST /api/ai/generate  { prompt, usePantry } -> recipe draft (NOT saved)
router.post(
  "/generate",
  asyncHandler(async (req, res) => {
    const parsed = aiGenerateInput.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const { prompt, usePantry } = parsed.data;

    const pantryNames = usePantry
      ? (
          await prisma.pantryItem.findMany({
            where: { userId: req.userId },
            select: { name: true },
          })
        ).map((p) => p.name)
      : [];

    try {
      // imagePrompt is only for the image — not returned to the client / saved.
      const { imagePrompt, ...recipe } = await generateRecipe(
        prompt,
        pantryNames,
      );

      // AI photo (best-effort) — English description -> image -> Cloudinary;
      // on failure the recipe is returned without a photo.
      let photoUrl: string | undefined;
      const description = imagePrompt || recipe.title;
      const dataUri = await generateDishImage(description);
      if (dataUri) {
        try {
          photoUrl = await uploadImageDataUri(dataUri);
        } catch (e) {
          console.error("[ai] качването на снимката се провали:", e);
        }
      }

      res.json({ ...recipe, ...(photoUrl ? { photoUrl } : {}) });
    } catch (err) {
      console.error("[ai] генерацията се провали:", err);
      res.status(502).json({
        error: "AI помощникът не успя да генерира рецепта. Опитай пак.",
      });
    }
  }),
);

export default router;
