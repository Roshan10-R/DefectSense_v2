import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { initDb } from "./db/database";
import detectRoutes from "./routes/detect";
import ragRoutes from "./routes/rag";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api", detectRoutes);
app.use("/api", ragRoutes);

app.get("/health", (_, res) => {
  res.json({
    status: "ok",
    service: "DefectSense API",
    db: "NeonDB (Postgres)",
    version: "1.0.0",
  });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`DefectSense backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err.message);
    process.exit(1);
  });
