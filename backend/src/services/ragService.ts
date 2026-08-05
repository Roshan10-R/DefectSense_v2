import axios from "axios";

const RAG_URL = process.env.RAG_URL || "http://localhost:8002";

interface Detection {
  defect_class: string;
  confidence: number;
  bbox: { x1: number; y1: number; x2: number; y2: number };
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function explainDetection(
  detections: Detection[],
  inference_time_ms: number
): Promise<string> {
  const { data } = await axios.post(`${RAG_URL}/explain`, {
    detections,
    inference_time_ms,
  });
  return data.explanation;
}

export async function chatWithRAG(
  message: string,
  conversationHistory: ChatMessage[],
  dbStats?: object
): Promise<string> {
  const { data } = await axios.post(`${RAG_URL}/chat`, {
    message,
    conversation_history: conversationHistory,
    db_stats: dbStats ?? null,
  });
  return data.response;
}
