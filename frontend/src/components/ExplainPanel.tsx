import { useState, useEffect } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Detection, explainDetection } from "../api/defectApi";

interface Props {
  detections: Detection[];
  inference_time_ms: number;
}

export default function ExplainPanel({ detections, inference_time_ms }: Props) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (detections.length === 0) return;
    setLoading(true);
    setError(false);
    setExplanation(null);

    explainDetection(detections, inference_time_ms)
      .then(setExplanation)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [detections, inference_time_ms]);

  if (detections.length === 0) return null;

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-500" />
        <span className="text-sm font-semibold text-indigo-700">AI Analysis</span>
        <span className="text-xs text-indigo-400 ml-auto">RAG · llama3-70b</span>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-indigo-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Analysing with RAG pipeline...</span>
        </div>
      )}

      {explanation && (
        <p className="text-sm text-gray-700 leading-relaxed">{explanation}</p>
      )}

      {error && (
        <p className="text-sm text-gray-400 italic">
          AI analysis unavailable — check that the RAG service is running on port 8002.
        </p>
      )}
    </div>
  );
}
