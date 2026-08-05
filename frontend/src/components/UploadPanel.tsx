import { useState, useCallback } from "react";
import { Upload, Loader2 } from "lucide-react";
import { uploadImage, DetectionResponse } from "../api/defectApi";

interface Props {
  onResult: (result: DetectionResponse) => void;
}

export default function UploadPanel({ onResult }: Props) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const result = await uploadImage(file);
      onResult(result);
    } catch {
      setError("Detection failed. Make sure all services are running.");
    } finally {
      setLoading(false);
    }
  }, [onResult]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div
      onDrop={onDrop}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer
        ${dragging ? "border-blue-500 bg-blue-50 scale-[1.01]" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"}`}
    >
      {loading ? (
        <div className="flex flex-col items-center gap-3 text-blue-600">
          <Loader2 className="animate-spin w-10 h-10" />
          <p className="font-medium">Running inference...</p>
          <p className="text-sm text-gray-400">YOLOv8n analyzing surface</p>
        </div>
      ) : (
        <>
          <Upload className="mx-auto w-10 h-10 text-gray-400 mb-3" />
          <p className="text-gray-600 mb-1 font-medium">Drag & drop a surface image</p>
          <p className="text-gray-400 text-sm mb-4">JPEG, PNG, or BMP up to 10MB</p>
          <label className="cursor-pointer bg-blue-600 text-white px-5 py-2 rounded-lg
            hover:bg-blue-700 transition-colors text-sm font-medium">
            Browse File
            <input
              type="file"
              accept="image/jpeg,image/png,image/bmp"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
        </>
      )}
      {error && (
        <p className="mt-4 text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}
    </div>
  );
}
