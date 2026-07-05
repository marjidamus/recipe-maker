import type { RequestHandler } from "express";

/**
 * Wraps an async handler so a thrown error doesn't crash the process
 * (e.g. a DB problem) — forwards it to the Express error middleware.
 */
export const asyncHandler =
  (fn: RequestHandler): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
