import { DetectionResponse } from "../api/defectApi";
import { CheckCircle, AlertTriangle, Clock } from "lucide-react";

const CLASS_COLORS: Record<string, string> = {
  crazing:         "bg-red-100 text-red-700 border-red-200",
  inclusion:       "bg-orange-100 text-orange-700 border-orange-200",
  patches:         "bg-yellow-100 text-yellow-700 border-yellow-200",
  pitted_surface:  "bg-purple-100 text-purple-700 border-purple-200",
  "rolled-in_scale": "bg-pink-100 text-pink-700 border-pink-200",
  scratches:       "bg-blue-100 text-blue-700 border-blue-200",
};

export default function ResultPanel({ result }: { result: DetectionResponse }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Detection Result</h2>
        <div className="flex items-center gap-1 text-gray-400 text-sm">
          <Clock className="w-3.5 h-3.5" />
          <span>{result.inference_time_ms}ms</span>
        </div>
      </div>

      {result.total_defects === 0 ? (
        <div className="flex items-center gap-2 text-green-600 bg-green-50 rounded-lg px-4 py-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">No defects detected — surface passed inspection</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-orange-600 bg-orange-50 rounded-lg px-4 py-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">
            {result.total_defects} defect{result.total_defects > 1 ? "s" : ""} detected
          </span>
        </div>
      )}

      {result.detections.length > 0 && (
        <div className="space-y-2">
          {result.detections.map((det, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
            >
              <span
                className={`text-sm font-medium px-2.5 py-1 rounded-full border
                  ${CLASS_COLORS[det.defect_class] ?? "bg-gray-100 text-gray-700 border-gray-200"}`}
              >
                {det.defect_class.replace(/_/g, " ").replace(/-/g, " ")}
              </span>
              <span className="text-sm text-gray-500 font-mono">
                {(det.confidence * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400">
        {new Date(result.timestamp).toLocaleString()} · Event IDs: {result.event_ids.join(", ")}
      </p>
    </div>
  );
}
