import axios from "axios";

const BASE_URL =
  (import.meta as any).env.VITE_API_URL || "/api";

export interface Detection {
  defect_class: string;
  confidence: number;
  bbox: { x1: number; y1: number; x2: number; y2: number };
}

export interface DetectionResponse {
  image_path: string;
  detections: Detection[];
  total_defects: number;
  inference_time_ms: number;
  event_ids: number[];
  timestamp: string;
}

export interface DefectSummary {
  defect_class: string;
  count: number;
  avg_confidence: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const uploadImage = async (file: File): Promise<DetectionResponse> => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await axios.post(`${BASE_URL}/detect`, form);
  return data;
};

export const fetchSummary = async (): Promise<DefectSummary[]> => {
  const { data } = await axios.get(`${BASE_URL}/summary`);
  return data;
};

export const fetchEvents = async (limit = 20): Promise<any[]> => {
  const { data } = await axios.get(`${BASE_URL}/events?limit=${limit}`);
  return data;
};

export const explainDetection = async (
  detections: Detection[],
  inference_time_ms: number
): Promise<string> => {
  const { data } = await axios.post(`${BASE_URL}/explain`, {
    detections,
    inference_time_ms,
  });
  return data.explanation;
};

export const sendChatMessage = async (
  message: string,
  conversationHistory: ChatMessage[]
): Promise<string> => {
  const { data } = await axios.post(`${BASE_URL}/chat`, {
    message,
    conversation_history: conversationHistory,
  });
  return data.response;
};
