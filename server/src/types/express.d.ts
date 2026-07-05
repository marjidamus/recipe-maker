// Extend Express Request with userId, which requireUser populates from Clerk.
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export {};
