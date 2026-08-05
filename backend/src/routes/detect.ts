import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { runDetection, getRecentEvents, getDefectSummary } from "../services/detectionService";

const router = Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, "../../uploads"),
  filename: (_, file, cb) =>
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  fileFilter: (_, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/bmp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPEG, PNG, BMP images are accepted"));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

router.post("/detect", upload.single("file"), async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: "No image file provided" });
  try {
    const result = await runDetection(req.file.path);
    return res.json({
      image_path: req.file.path,
      detections: result.detections,
      total_defects: result.detections.length,
      inference_time_ms: result.inference_time_ms,
      event_ids: result.eventIds,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Detection error:", err.message);
    return res.status(500).json({ error: "Detection failed. Is the inference service running?" });
  }
});

router.get("/events", async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    res.json(await getRecentEvents(limit));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

router.get("/summary", async (_: Request, res: Response) => {
  try {
    res.json(await getDefectSummary());
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

export default router;
