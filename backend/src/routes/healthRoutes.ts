import { Router } from "express";
import sql from "../config/db.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await sql`SELECT 1`;
    res.status(200).json({ success: true, status: "healthy", application: "VeloraBookings API", database: "connected" });
  } catch {
    res.status(503).json({ success: false, status: "unavailable", application: "VeloraBookings API", database: "disconnected" });
  }
});

export default router;
