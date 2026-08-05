from ultralytics import YOLO

print("YOLO imported:", YOLO)

import yaml
import os

def train():
    # Load pretrained YOLOv8n (nano - fast, edge-friendly)
    model = YOLO("yolov8n.pt")

    results = model.train(
        data="configs/defectsense.yaml",
        epochs=50,
        imgsz=640,
        batch=16,
        name="defectsense_v1",
        project="models/training",
        device=0,                  # GPU
        patience=10,               # early stopping
        save=True,
        plots=True,
        pretrained=True,
        optimizer="AdamW",
        lr0=0.001,
        weight_decay=0.0005,
        augment=True,
    )

    print(f"\nTraining complete.")
    print(f"Best mAP50: {results.results_dict.get('metrics/mAP50(B)', 'N/A')}")
    print(f"Best model saved to: models/training/defectsense_v1/weights/best.pt")

if __name__ == "__main__":
    train()