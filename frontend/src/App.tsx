import { useState } from "react";
import { Cpu } from "lucide-react";
import UploadPanel from "./components/UploadPanel";
import ResultPanel from "./components/ResultPanel";
import ExplainPanel from "./components/ExplainPanel";
import SummaryChart from "./components/SummaryChart";
import EventsTable from "./components/EventsTable";
import ChatPanel from "./components/ChatPanel";
import { DetectionResponse } from "./api/defectApi";

export default function App() {
  const [result, setResult] = useState<DetectionResponse | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <Cpu className="w-5 h-5 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">DefectSense</h1>
          <span className="text-sm text-gray-400">
            Industrial Surface Defect Detection
          </span>
          <div className="ml-auto flex items-center gap-4 text-xs text-gray-400">
            <span>YOLOv8n · mAP50 0.729</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              NEU-DET · 6 classes
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Top row: Upload + Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-4">
            <UploadPanel onResult={setResult} />
            {result && <ResultPanel result={result} />}
            {result && result.total_defects > 0 && (
              <ExplainPanel
                detections={result.detections}
                inference_time_ms={result.inference_time_ms}
              />
            )}
          </div>
          {/* Right column */}
          <SummaryChart />
        </div>

        {/* Bottom row: Events + Chat */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EventsTable />
          <ChatPanel />
        </div>
      </main>
    </div>
  );
}
