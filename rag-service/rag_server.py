import os
import sys
import secrets
from pathlib import Path
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from dotenv import load_dotenv

load_dotenv()

sys.path.insert(0, str(Path(__file__).parent))
from rag_pipeline import RAGPipeline

app = FastAPI(title="DefectSense RAG Reasoning Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

KB_DIR = Path(__file__).parent / "knowledge_base"
service_key = os.getenv("RAG_SERVICE_KEY")
if os.getenv("RENDER") and not service_key:
    raise RuntimeError("Set RAG_SERVICE_KEY before deployment")
pipeline = RAGPipeline(str(KB_DIR))


def authorize(authorization: str = Header(default="")):
    if service_key and not secrets.compare_digest(
        authorization.encode(), f"Bearer {service_key}".encode()
    ):
        raise HTTPException(status_code=401, detail="Unauthorized")


class BBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class Detection(BaseModel):
    defect_class: str
    confidence: float
    bbox: BBox


class ExplainRequest(BaseModel):
    detections: List[Detection]
    inference_time_ms: float


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessage]] = []
    db_stats: Optional[Dict] = None


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "DefectSense RAG",
        "model": pipeline.groq_model,
        "embedder": None if pipeline.keyword else "all-MiniLM-L6-v2",
        "retrieval": "bm25" if pipeline.keyword else "semantic",
        "documents_indexed": len(pipeline.documents)
    }


@app.post("/explain", dependencies=[Depends(authorize)])
def explain(req: ExplainRequest):
    try:
        detections = [d.model_dump() for d in req.detections]
        explanation = pipeline.explain_detection(detections, req.inference_time_ms)
        return {"explanation": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail="RAG request failed") from e


@app.post("/chat", dependencies=[Depends(authorize)])
def chat(req: ChatRequest):
    try:
        history = [{"role": m.role, "content": m.content} for m in req.conversation_history]
        response = pipeline.chat(req.message, history, req.db_stats)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail="RAG request failed") from e


if __name__ == "__main__":
    uvicorn.run("rag_server:app", host="0.0.0.0", port=8002, reload=True)
