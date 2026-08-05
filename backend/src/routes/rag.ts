import { Router, Request, Response } from "express";
import { explainDetection, chatWithRAG } from "../services/ragService";
import { getDefectSummary, getRecentEvents } from "../services/detectionService";

const router = Router();

router.post("/explain", async (req: Request, res: Response) => {
  const { detections, inference_time_ms } = req.body;
  if (!detections) return res.status(400).json({ error: "detections required" });
  try {
    const explanation = await explainDetection(detections, inference_time_ms ?? 0);
    return res.json({ explanation });
  } catch (err: any) {
    console.error("RAG explain error:", err.message);
    return res.status(500).json({ error: "RAG service unavailable" });
  }
});

router.post("/chat", async (req: Request, res: Response) => {
  const { message, conversation_history } = req.body;
  if (!message) return res.status(400).json({ error: "message required" });
  try {
    const [summary, recentEvents] = await Promise.all([
      getDefectSummary(),
      getRecentEvents(100),
    ]);
    const dbStats = {
      defect_summary: summary,
      total_inspections: recentEvents.length,
      recent_defect_classes: (recentEvents as any[])
        .slice(0, 10)
        .map((e) => e.defect_class),
    };
    const response = await chatWithRAG(message, conversation_history ?? [], dbStats);
    return res.json({ response });
  } catch (err: any) {
    console.error("RAG chat error:", err.message);
    return res.status(500).json({ error: "RAG service unavailable" });
  }
});

export default router;
