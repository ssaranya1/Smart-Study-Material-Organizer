import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { connectDatabase } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";

const app = express();
const port = process.env.PORT || 5000;
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "12mb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok", database: process.env.MONGODB_URI ? "mongodb" : "not-configured", timestamp: new Date().toISOString() }));
app.use("/api/auth", authRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/saved", savedRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "../../frontend/dist");
app.use(express.static(frontendDist));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(frontendDist, "index.html"), (error) => error && next(error));
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error.message === "Only PDF files are allowed.") return res.status(400).json({ message: error.message });
  if (error.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "PDF files must be 10 MB or smaller." });
  res.status(error.status || 500).json({ message: error.message || "Internal server error." });
});

connectDatabase()
  .then(() => app.listen(port, () => console.log(`StudyVault API running at http://localhost:${port}`)))
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });

export default app;
