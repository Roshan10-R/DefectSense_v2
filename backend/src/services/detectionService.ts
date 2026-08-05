import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import pool from "../db/database";

const INFERENCE_URL = process.env.INFERENCE_URL || "http://localhost:8001";

interface BBox {
  x1: number; y1: number; x2: number; y2: number;
}

interface Detection {
  defect_class: string;
  confidence: number;
  bbox: BBox;
}

interface InferenceResult {
  detections: Detection[];
  inference_time_ms: number;
  total_defects: number;
}

export async function runDetection(
  filePath: string
): Promise<{ eventIds: number[]; detections: Detection[]; inference_time_ms: number }> {
  const form = new FormData();
  form.append("file", fs.createReadStream(filePath), {
    filename: "image.jpg",
    contentType: "image/jpeg",
  });

  const { data }: { data: InferenceResult } = await axios.post(
    `${INFERENCE_URL}/infer`,
    form,
    { headers: form.getHeaders() }
  );

  const { detections, inference_time_ms } = data;
  const eventIds: number[] = [];
  const client = await pool.connect();

  try {
    if (detections.length === 0) {
      const res = await client.query(
        `INSERT INTO detection_events
         (image_path, defect_class, confidence, bbox_x1, bbox_y1, bbox_x2, bbox_y2, inference_time_ms)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING event_id`,
        [filePath, "none", 0, 0, 0, 0, 0, inference_time_ms]
      );
      eventIds.push(res.rows[0].event_id);
    } else {
      for (const det of detections) {
        const res = await client.query(
          `INSERT INTO detection_events
           (image_path, defect_class, confidence, bbox_x1, bbox_y1, bbox_x2, bbox_y2, inference_time_ms)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING event_id`,
          [
            filePath, det.defect_class, det.confidence,
            det.bbox.x1, det.bbox.y1, det.bbox.x2, det.bbox.y2,
            inference_time_ms,
          ]
        );
        eventIds.push(res.rows[0].event_id);
      }
    }
  } finally {
    client.release();
  }

  return { eventIds, detections, inference_time_ms };
}

export async function getRecentEvents(limit: number = 50): Promise<any[]> {
  const client = await pool.connect();
  try {
    const res = await client.query(
      `SELECT * FROM detection_events ORDER BY timestamp DESC LIMIT $1`,
      [limit]
    );
    return res.rows;
  } finally {
    client.release();
  }
}

export async function getDefectSummary(): Promise<any[]> {
  const client = await pool.connect();
  try {
    const res = await client.query(`
      SELECT defect_class,
             COUNT(*) as count,
             ROUND(AVG(confidence)::NUMERIC, 3) as avg_confidence
      FROM detection_events
      WHERE defect_class != 'none'
      GROUP BY defect_class
      ORDER BY count DESC
    `);
    return res.rows;
  } finally {
    client.release();
  }
}
