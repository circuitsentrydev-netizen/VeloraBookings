import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type AuthUser = { id: string; role: "customer" | "admin" };
declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

const secret: string = process.env.JWT_SECRET ?? "";
if (!secret) throw new Error("JWT_SECRET is required.");

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : "";

  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string" ||
      (decoded.role !== "customer" && decoded.role !== "admin")
    ) {
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }

    req.authUser = { id: decoded.id, role: decoded.role };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.authUser?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required." });
  }
  return next();
}
