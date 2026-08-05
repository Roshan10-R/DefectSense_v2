import onnxruntime as ort
import numpy as np
import time

def benchmark(onnx_path, provider="CPUExecutionProvider", runs=100):
    session = ort.InferenceSession(
        onnx_path,
        providers=[provider]
    )

    input_name = session.get_inputs()[0].name

    dummy = np.random.rand(1,3,640,640).astype(np.float32)

    # Warmup
    for _ in range(10):
        session.run(None,{input_name:dummy})

    latencies=[]

    for _ in range(runs):
        start=time.perf_counter()
        session.run(None,{input_name:dummy})
        latencies.append((time.perf_counter()-start)*1000)

    latencies=np.array(latencies)

    print("="*45)
    print(f"Provider      : {provider}")
    print(f"Runs          : {runs}")
    print(f"Average       : {latencies.mean():.2f} ms")
    print(f"Min           : {latencies.min():.2f} ms")
    print(f"Max           : {latencies.max():.2f} ms")
    print(f"P95           : {np.percentile(latencies,95):.2f} ms")
    print(f"P99           : {np.percentile(latencies,99):.2f} ms")
    print(f"FPS           : {1000/latencies.mean():.2f}")
    print("="*45)

if __name__=="__main__":
    benchmark(
        "runs/detect/models/training/defectsense_v1-6/weights/best.onnx",
        provider="CPUExecutionProvider"
    )