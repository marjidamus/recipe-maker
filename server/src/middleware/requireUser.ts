import type { RequestHandler } from "express";
import { getAuth } from "@clerk/express";

/**
 * Guard for the JSON API: requires a valid Clerk token and returns 401 JSON if
 * missing. Unlike Clerk's requireAuth() (which redirects GET requests to
 * sign-in), this returns a clean 401 — correct for an SPA that calls via fetch.
 *
 * On success it sets req.userId for downstream use.
 */
export const requireUser: RequestHandler = (req, res, next) => {
  const { userId } = getAuth(req);

  if (!userId) {
    res.status(401).json({ error: "Не сте влезли." });
    return;
  }

  req.userId = userId;
  next();
};
