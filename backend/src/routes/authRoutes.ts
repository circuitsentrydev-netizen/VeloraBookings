import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import sql from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const secret = process.env.JWT_SECRET!;
const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).optional().default(""),
  password: z.string().min(8).max(72)
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Please provide valid details. Password must be at least 8 characters." });
  const data = parsed.data;
  try {
    const hash = await bcrypt.hash(data.password, 12);
    const rows = await sql`INSERT INTO users (first_name,last_name,email,phone,password_hash)
      VALUES (${data.firstName},${data.lastName},${data.email.toLowerCase()},${data.phone},${hash})
      RETURNING id,first_name,last_name,email,phone,role`;
    const user = rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: "2h" });
    return res.status(201).json({ success: true, user, token });
  } catch (error: any) {
    if (error?.code === "23505") return res.status(409).json({ success: false, message: "An account with this email already exists." });
    return res.status(500).json({ success: false, message: "Could not create account." });
  }
});

router.post("/login", async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Email and password are required." });
  try {
    const rows = await sql`SELECT id,first_name,last_name,email,phone,role,password_hash FROM users WHERE email=${parsed.data.email.toLowerCase()} LIMIT 1`;
    const user = rows[0];
    if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) return res.status(401).json({ success: false, message: "Email or password is incorrect." });
    const token = jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: "2h" });
    const { password_hash: _hash, ...safeUser } = user;
    return res.json({ success: true, user: safeUser, token });
  } catch {
    return res.status(500).json({ success: false, message: "Could not sign in." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const rows = await sql`SELECT id,first_name,last_name,email,phone,role FROM users WHERE id=${req.authUser!.id} LIMIT 1`;
    if (!rows[0]) return res.status(404).json({ success: false, message: "Account not found." });
    return res.json({ success: true, user: rows[0] });
  } catch { return res.status(500).json({ success: false, message: "Could not load account." }); }
});

export default router;
