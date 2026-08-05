import { useEffect, useState } from "react";
import { fetchEvents } from "../api/defectApi";
import { List } from "lucide-react";

const CLASS_COLORS: Record<string, string> = {
  crazing:           "bg-red-100 text-red-600",
  inclusion:         "bg-orange-100 text-orange-600",
  patches:           "bg-yellow-100 text-yellow-600",
  pitted_surface:    "bg-purple-100 text-purple-600",
  "rolled-in_scale": "bg-pink-100 text-pink-600",
  scratches:         "bg-blue-100 text-blue-600",
  none:              "bg-green-100 text-green-600",
};

export default function EventsTable() {
  const [events, setEvents] = useState<any[]>([]);

  const load = () => fetchEvents(20).then(setEvents).catch(() => {});

  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <List className="w-4 h-4 text-gray-500" />
        <h2 className="text-lg font-semibold text-gray-800">Recent Detections</h2>
        <span className="text-xs text-gray-400 ml-auto">{events.length} events</span>
      </div>

      {events.length === 0 ? (
        <div className="text-center text-gray-400 text-sm py-8">
          No events yet. Upload an image to begin logging.
        </div>
      ) : (
        <div className="overflow-y-auto max-h-64">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50">
              <tr className="text-left text-gray-500 text-xs uppercase tracking-wide">
                <th className="pb-2 pr-4 font-medium">Time</th>
                <th className="pb-2 pr-4 font-medium">Defect</th>
                <th className="pb-2 pr-4 font-medium">Confidence</th>
                <th className="pb-2 font-medium">Inference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {events.map((ev, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="py-2 pr-4 text-gray-400 whitespace-nowrap text-xs">
                    {new Date(ev.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${CLASS_COLORS[ev.defect_class] ?? "bg-gray-100 text-gray-600"}`}>
                      {ev.defect_class.replace(/_/g, " ").replace(/-/g, " ")}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-gray-600 font-mono text-xs">
                    {ev.defect_class === "none" ? "—" : `${(ev.confidence * 100).toFixed(1)}%`}
                  </td>
                  <td className="py-2 text-gray-400 text-xs">
                    {ev.inference_time_ms?.toFixed(1)}ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
