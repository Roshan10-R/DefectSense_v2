from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import onnxruntime as ort
import time
import os

app = FastAPI(title="DefectSense Inference Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CLASS_NAMES = [
    "crazing", "inclusion", "patches",
    "pitted_surface", "rolled-in_scale", "scratches"
]

# Model path — relative to project root
ONNX_PATH = os.path.join(
   
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "runs", "detect", "models", "training",
    "defectsense_v1-6", "weights", "best.onnx"
)

if not os.path.exists(ONNX_PATH):
    raise FileNotFoundError("ONNX model file not found")

CONF_THRESHOLD = 0.25
INPUT_SIZE = 640

print(f"Loading model from: {ONNX_PATH}")
session = ort.InferenceSession(
    ONNX_PATH,
    providers=["CUDAExecutionProvider", "CPUExecutionProvider"]
)
input_name = session.get_inputs()[0].name
print(f"Inference engine ready. Active provider: {session.get_providers()[0]}")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": "YOLOv8n-NEU-DET",
        "provider": session.get_providers()[0]
    }


@app.post("/infer")
async def infer(file: UploadFile = File(...)):
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    orig_h, orig_w = image.shape[:2]

    # Preprocess
    img = cv2.resize(image, (INPUT_SIZE, INPUT_SIZE))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    img = np.transpose(img, (2, 0, 1))[np.newaxis, :]

    # Inference
    start = time.perf_counter()
    outputs = session.run(None, {input_name: img})
    inference_time_ms = round((time.perf_counter() - start) * 1000, 2)

    # Postprocess — YOLOv8 ONNX output shape: [1, 10, 8400]
    predictions = outputs[0][0]  # shape: [10, 8400]
    detections = []

    for pred in predictions.T:  # iterate over 8400 boxes
        x_center, y_center, w, h = pred[:4]
        class_scores = pred[4:]
        class_id = int(np.argmax(class_scores))
        confidence = float(class_scores[class_id])

        if confidence < CONF_THRESHOLD:
            continue

        x1 = float((x_center - w / 2) * orig_w / INPUT_SIZE)
        y1 = float((y_center - h / 2) * orig_h / INPUT_SIZE)
        x2 = float((x_center + w / 2) * orig_w / INPUT_SIZE)
        y2 = float((y_center + h / 2) * orig_h / INPUT_SIZE)

        detections.append({
            "defect_class": CLASS_NAMES[class_id],
            "confidence": round(confidence, 4),
            "bbox": {"x1": x1, "y1": y1, "x2": x2, "y2": y2}
        })

    return {
        "detections": detections,
        "inference_time_ms": inference_time_ms,
        "total_defects": len(detections)
    }
