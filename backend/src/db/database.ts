import { Pool } from "pg";
import dotenv from "dotenv";
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
});

export const initDb = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS detection_events (
        event_id          SERIAL PRIMARY KEY,
        image_path        TEXT NOT NULL,
        defect_class      TEXT NOT NULL,
        confidence        REAL NOT NULL,
        bbox_x1           REAL,
        bbox_y1           REAL,
        bbox_x2           REAL,
        bbox_y2           REAL,
        inference_time_ms REAL,
        timestamp         TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    await client.query(`
      CREATE OR REPLACE VIEW defect_summary AS
      SELECT
        defect_class,
        COUNT(*) AS total_count,
        ROUND(AVG(confidence)::NUMERIC, 3) AS avg_confidence,
        DATE(timestamp) AS date
      FROM detection_events
      WHERE defect_class != 'none'
      GROUP BY defect_class, DATE(timestamp);
    `);
    console.log("NeonDB tables initialized successfully");
  } finally {
    client.release();
  }
};

export default pool;
