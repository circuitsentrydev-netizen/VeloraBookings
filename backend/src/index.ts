import "dotenv/config";
import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes.js";

const app = express();
const port = Number(process.env.PORT ?? 3002);
const allowedOrigin = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/health", healthRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.listen(port, () => {
  console.log(`VeloraBookings API listening on port ${port}`);
});
