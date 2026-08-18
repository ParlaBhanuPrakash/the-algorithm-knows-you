import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import apiRouter from "./routes/api.js";
import { getDb } from "./db/index.js";
import { seedDemoData } from "./db/seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || "3001", 10);

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// API routes
app.use("/api", apiRouter);

// Serve static frontend in production
const clientDist = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDist));
app.get("*", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

// Initialize database and seed demo data
try {
  getDb();
  seedDemoData();
  console.log("Database initialized and demo data seeded.");
} catch (err) {
  console.error("Database initialization error:", err);
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
  console.log(`AI Mode: ${process.env.AI_PROVIDER || "demo"}`);
});

export default app;
