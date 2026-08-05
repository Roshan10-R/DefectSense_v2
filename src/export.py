from ultralytics import YOLO

def export():
    model = YOLO("runs/detect/models/training/defectsense_v1-6/weights/best.pt")

    # ONNX
    onnx_path = model.export(
        format="onnx",
        imgsz=640,
        simplify=True,
        opset=12,
    )
    print(f"ONNX exported to {onnx_path}")

    # LiteRT (only works on Linux/macOS)
    try:
        litert_path = model.export(
            format="litert",
            imgsz=640,
        )
        print(f"LiteRT exported to {litert_path}")
    except Exception as e:
        print(f"Skipping LiteRT export: {e}")

if __name__ == "__main__":
    export()