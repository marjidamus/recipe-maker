import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/asyncHandler";
import { recipeInput, recipeUpdate, recipeQuery } from "../schemas/recipe";

const router = Router();

// All handlers rely on requireUser (mounted before the router), so req.userId
// is guaranteed. Every query is scoped to it.

// GET /api/recipes?q=&tags=&difficulty=  — search + filter
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = recipeQuery.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const { q, tags, difficulty, category } = parsed.data;

    const tagList = tags
      ? tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const where: Prisma.RecipeWhereInput = {
      userId: req.userId,
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
      ...(tagList.length ? { tags: { hasEvery: tagList } } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(category ? { category } : {}),
    };

    const recipes = await prisma.recipe.findMany({
      where,
      include: { ingredients: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(recipes);
  }),
);

// POST /api/recipes  — create (manual OR saving an AI draft)
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = recipeInput.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const { ingredients, ...data } = parsed.data;

    const recipe = await prisma.recipe.create({
      data: {
        ...data,
        userId: req.userId!,
        ingredients: { create: ingredients },
      },
      include: { ingredients: true },
    });

    res.status(201).json(recipe);
  }),
);

// GET /api/recipes/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const recipe = await prisma.recipe.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { ingredients: true },
    });
    if (!recipe) {
      res.status(404).json({ error: "Рецептата не е намерена." });
      return;
    }
    res.json(recipe);
  }),
);

// PATCH /api/recipes/:id
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const parsed = recipeUpdate.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    // Ownership check (scoped to userId).
    const existing = await prisma.recipe.findFirst({
      where: { id: req.params.id, userId: req.userId },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Рецептата не е намерена." });
      return;
    }

    const { ingredients, ...data } = parsed.data;

    const recipe = await prisma.$transaction(async (tx) => {
      await tx.recipe.update({ where: { id: existing.id }, data });
      // If ingredients are provided, replace the whole set (free-text rows, §3).
      if (ingredients) {
        await tx.recipeIngredient.deleteMany({
          where: { recipeId: existing.id },
        });
        await tx.recipeIngredient.createMany({
          data: ingredients.map((ing) => ({ ...ing, recipeId: existing.id })),
        });
      }
      return tx.recipe.findUnique({
        where: { id: existing.id },
        include: { ingredients: true },
      });
    });

    res.json(recipe);
  }),
);

// DELETE /api/recipes/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const result = await prisma.recipe.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    if (result.count === 0) {
      res.status(404).json({ error: "Рецептата не е намерена." });
      return;
    }
    res.status(204).end();
  }),
);

export default router;
