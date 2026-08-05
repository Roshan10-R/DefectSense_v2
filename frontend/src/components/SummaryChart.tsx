import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { fetchSummary, DefectSummary } from "../api/defectApi";
import { BarChart2 } from "lucide-react";

const COLORS = ["#3b82f6","#ef4444","#f97316","#eab308","#8b5cf6","#ec4899"];

export default function SummaryChart() {
  const [data, setData] = useState<DefectSummary[]>([]);

  const load = () => fetchSummary().then(setData).catch(() => {});

  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 h-full">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 className="w-4 h-4 text-gray-500" />
        <h2 className="text-lg font-semibold text-gray-800">Defect Distribution</h2>
        <span className="text-xs text-gray-400 ml-auto">auto-refreshes every 10s</span>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
          No defect data yet. Upload an image to get started.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <XAxis
              dataKey="defect_class"
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => v.replace(/_/g, " ").replace(/-/g, " ")}
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(v: number, name: string) =>
                name === "count" ? [v, "Detections"] : [v, "Avg Confidence"]
              }
              labelFormatter={(l) => String(l).replace(/_/g, " ").replace(/-/g, " ")}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
