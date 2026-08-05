# DefectSense System Overview

## What DefectSense Does
DefectSense is an automated industrial surface defect detection system for steel manufacturing.
It uses a YOLOv8n deep learning model trained on the NEU-DET dataset to detect 6 types of
surface defects in real-time from product images.

## Model Details
- Architecture: YOLOv8 nano (YOLOv8n) — optimized for edge deployment
- Dataset: NEU Surface Defect Detection (NEU-DET) — 1800 images, 6 defect classes
- Performance: mAP50 = 0.729 on validation set
- Inference time: approximately 7ms on GPU, approximately 80ms on CPU (edge-simulated)
- Export formats: ONNX (primary), TFLite (edge deployment)

## Defect Classes
1. Crazing — network of fine surface cracks
2. Inclusion — embedded non-metallic particles
3. Patches — irregular surface texture anomalies
4. Pitted Surface — surface cavities and craters
5. Rolled-in Scale — embedded oxide scale
6. Scratches — linear mechanical surface marks

## System Architecture
- Python inference microservice (ONNX Runtime, port 8001)
- Node.js REST API with NeonDB logging (port 3001)
- Python RAG reasoning service (sentence-transformers + FAISS + Groq, port 8002)
- React TypeScript dashboard (port 5173)

## RAG Reasoning Layer
The reasoning layer retrieves relevant defect documentation and uses llama3-70b via Groq
to generate plain-language explanations of detections, severity assessments, and
recommended actions. It can also answer natural-language questions about defect trends
by combining retrieved documentation with live database statistics.
