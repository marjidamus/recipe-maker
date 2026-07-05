import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import type { ErrorRequestHandler } from "express";
import { requireUser } from "./middleware/requireUser";
import meRouter from "./routes/me";
import recipesRouter from "./routes/recipes";
import pantryRouter from "./routes/pantry";
import aiRouter from "./routes/ai";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);
app.use(express.json());

// clerkMiddleware() reads the Authorization: Bearer <token> and populates req auth.
// Applied globally; individual routes are protected with requireUser.
app.use(clerkMiddleware());

// Public health check.
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// Protected routes (requireUser sets req.userId).
app.use("/api/me", meRouter);
app.use("/api/recipes", requireUser, recipesRouter);
app.use("/api/pantry", requireUser, pantryRouter);
app.use("/api/ai", requireUser, aiRouter);

// JSON error handler — catches errors from asyncHandler (e.g. DB issues).
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error("[server] грешка:", err);
  res.status(500).json({ error: "Вътрешна грешка на сървъра." });
};
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[server] слуша на http://localhost:${PORT}`);
});
