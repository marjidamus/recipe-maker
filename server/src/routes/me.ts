import { Router } from "express";
import { requireUser } from "../middleware/requireUser";

const router = Router();

// Protected endpoint: proves the Clerk token is validated and userId extracted.
// requireUser returns 401 JSON for a missing/invalid token.
router.get("/", requireUser, (req, res) => {
  res.json({ userId: req.userId });
});

export default router;
