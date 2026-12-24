import os
from types import SimpleNamespace
from unittest.mock import patch

os.environ.update(RAG_RETRIEVAL="keyword", GROQ_API_KEY="test", RAG_SERVICE_KEY="test")
from fastapi.testclient import TestClient
from rag_server import app, pipeline

client = TestClient(app)
health = client.get("/health").json()
assert health["retrieval"] == "bm25" and health["documents_indexed"] > 0
for label in ("crazing", "inclusion", "patches", "pitted_surface", "rolled-in_scale", "scratches"):
    hits = pipeline.retrieve(label + " steel surface defect cause severity")
    assert label.replace("-", "_") + ".md" in [h["source"] for h in hits], label
reply = SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content="ok"))])
with patch.object(pipeline.groq_client.chat.completions, "create", return_value=reply):
    for path, body, field in [
        ("/chat", {"message": "What causes scratches?"}, "response"),
        ("/explain", {"detections": [], "inference_time_ms": 10}, "explanation"),
    ]:
        assert client.post(path, json=body).status_code == 401
        assert client.post(path, json=body, headers={"Authorization": "Bearer test"}).json()[field] == "ok"
print(health)
