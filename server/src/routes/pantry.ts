import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/asyncHandler";
import { pantryInput, pantryUpdate } from "../schemas/pantry";

const router = Router();

// requireUser is mounted before the router → req.userId is guaranteed.
// Every query is scoped to it.

// GET /api/pantry
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const items = await prisma.pantryItem.findMany({
      where: { userId: req.userId },
      orderBy: { name: "asc" },
    });
    res.json(items);
  }),
);

// POST /api/pantry
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = pantryInput.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const item = await prisma.pantryItem.create({
      data: { ...parsed.data, userId: req.userId! },
    });
    res.status(201).json(item);
  }),
);

// PATCH /api/pantry/:id
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const parsed = pantryUpdate.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    const result = await prisma.pantryItem.updateMany({
      where: { id: req.params.id, userId: req.userId },
      data: parsed.data,
    });
    if (result.count === 0) {
      res.status(404).json({ error: "Продуктът не е намерен." });
      return;
    }
    const item = await prisma.pantryItem.findUnique({
      where: { id: req.params.id },
    });
    res.json(item);
  }),
);

// DELETE /api/pantry/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const result = await prisma.pantryItem.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    if (result.count === 0) {
      res.status(404).json({ error: "Продуктът не е намерен." });
      return;
    }
    res.status(204).end();
  }),
);

export default router;
