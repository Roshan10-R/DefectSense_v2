import os
import sys
from pathlib import Path
from fastapi import FastAPI, HTTPException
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
pipeline = RAGPipeline(str(KB_DIR))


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
        "model": "llama3-70b-8192",
        "embedder": "all-MiniLM-L6-v2",
        "documents_indexed": len(pipeline.documents)
    }


@app.post("/explain")
async def explain(req: ExplainRequest):
    try:
        detections = [d.dict() for d in req.detections]
        explanation = pipeline.explain_detection(detections, req.inference_time_ms)
        return {"explanation": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        history = [{"role": m.role, "content": m.content} for m in req.conversation_history]
        response = pipeline.chat(req.message, history, req.db_stats)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run("rag_server:app", host="0.0.0.0", port=8002, reload=True)
