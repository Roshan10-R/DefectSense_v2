import os
import json
import math
import re
from collections import Counter
from pathlib import Path
from groq import Groq
from typing import List, Dict, Any


class RAGPipeline:
    def __init__(self, knowledge_base_dir: str):
        self.keyword = os.getenv("RAG_RETRIEVAL", "semantic") == "keyword"
        if not self.keyword:
            from sentence_transformers import SentenceTransformer
            self.embedder = SentenceTransformer("all-MiniLM-L6-v2")
        self.groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
        self.groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        self.documents: List[Dict] = []
        self.index = None
        self._build_index(knowledge_base_dir)

    def _complete(self, **kwargs):
        try:
            return self.groq_client.chat.completions.create(**kwargs)
        except Exception as exc:
            print("Groq request failed:", type(exc).__name__,
                  getattr(exc, "status_code", None), getattr(exc, "code", None), flush=True)
            raise

    def _chunk_text(self, text: str, chunk_size: int = 400, overlap: int = 50) -> List[str]:
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        chunks = []
        for para in paragraphs:
            words = para.split()
            if len(words) <= chunk_size:
                chunks.append(para)
            else:
                start = 0
                while start < len(words):
                    end = min(start + chunk_size, len(words))
                    chunks.append(" ".join(words[start:end]))
                    start += chunk_size - overlap
        return [c for c in chunks if len(c.strip()) > 20]

    def _build_index(self, kb_dir: str):
        kb_path = Path(kb_dir)
        files = list(kb_path.glob("*.md"))
        if not files:
            raise RuntimeError("Missing knowledge base")

        for f in sorted(files):
            content = f.read_text(encoding="utf-8")
            chunks = self._chunk_text(content)
            for chunk in chunks:
                self.documents.append({"text": chunk, "source": f.name})

        if not self.documents:
            raise RuntimeError("Empty knowledge base")
        if self.keyword:
            self.terms = [Counter(self._tokens(d["source"][:-3] + " " + d["text"]))
                          for d in self.documents]
            self.df = Counter(t for row in self.terms for t in row)
            self.avg_len = sum(sum(row.values()) for row in self.terms) / len(self.terms)
            return

        import numpy as np
        import faiss
        print(f"Embedding {len(self.documents)} chunks from {len(files)} documents...")
        texts = [d["text"] for d in self.documents]
        embeddings = self.embedder.encode(texts, show_progress_bar=True, batch_size=32)
        embeddings = embeddings.astype(np.float32)
        faiss.normalize_L2(embeddings)

        dim = embeddings.shape[1]
        self.index = faiss.IndexFlatIP(dim)
        self.index.add(embeddings)
        print(f"FAISS index ready: {len(self.documents)} chunks, {dim}-dim embeddings")

    @staticmethod
    def _tokens(text):
        return re.findall(r"[a-z0-9]+", text.lower())

    def retrieve(self, query: str, top_k: int = 4) -> List[Dict]:
        if self.keyword:
            # BM25 with k1=1.2 and b=0.75
            terms = set(self._tokens(query))
            results = []
            for doc, row in zip(self.documents, self.terms):
                norm = 1.2 * (0.25 + 0.75 * sum(row.values()) / self.avg_len)
                score = sum(math.log((len(self.terms) + 1) / (self.df[t] + 0.5))
                            * row[t] * 2.2 / (row[t] + norm) for t in terms if t in row)
                if score:
                    results.append({**doc, "score": score})
            return sorted(results, key=lambda d: -d["score"])[:top_k]

        import numpy as np
        import faiss
        if self.index is None or len(self.documents) == 0:
            return []
        query_emb = self.embedder.encode([query]).astype(np.float32)
        faiss.normalize_L2(query_emb)
        distances, indices = self.index.search(query_emb, top_k)
        results = []
        for j, i in enumerate(indices[0]):
            if i < len(self.documents) and float(distances[0][j]) >= 0.2:
                results.append({
                    "text": self.documents[i]["text"],
                    "source": self.documents[i]["source"],
                    "score": round(float(distances[0][j]), 4)
                })
        return results

    def explain_detection(self, detections: List[Dict], inference_time_ms: float) -> str:
        if not detections:
            query = "steel surface inspection no defects found acceptable quality"
        else:
            classes = " ".join(set(d["defect_class"] for d in detections))
            query = f"{classes} steel surface defect cause severity"

        chunks = self.retrieve(query, top_k=4)
        context = "\n\n".join(
            f"[Source: {c['source']}]\n{c['text']}" for c in chunks
        ) if chunks else "No specific documentation retrieved."

        if not detections:
            detection_text = "No defects detected. Surface passed inspection."
        else:
            lines = []
            for d in detections:
                b = d["bbox"]
                lines.append(
                    f"  - {d['defect_class'].replace('_', ' ').title()}: "
                    f"{round(d['confidence'] * 100, 1)}% confidence | "
                    f"BBox: ({round(b['x1'])}, {round(b['y1'])}) → ({round(b['x2'])}, {round(b['y2'])})"
                )
            detection_text = "\n".join(lines)

        prompt = f"""You are a quality control expert for steel manufacturing.
Use the following technical documentation to explain the detection results.

TECHNICAL DOCUMENTATION:
{context}

DETECTION RESULTS:
{detection_text}
Inference time: {inference_time_ms}ms

Provide a concise expert explanation (3-5 sentences) covering:
1. What defects were found and their most likely root causes
2. Severity assessment based on the confidence scores
3. Recommended immediate action (accept / hold for review / reject)

Be specific, professional, and actionable. Do not repeat the raw numbers."""

        response = self._complete(
            model=self.groq_model,
            messages=[{"role": "user", "content": prompt}],
            max_completion_tokens=1536,
            **({"reasoning_effort": "low"} if self.groq_model.startswith("openai/gpt-oss-") else {}),
            temperature=0.3
        )
        return response.choices[0].message.content.strip()

    def chat(self, message: str, conversation_history: List[Dict], db_stats: Dict = None) -> str:
        chunks = self.retrieve(message, top_k=3)
        context = "\n\n".join(
            f"[Source: {c['source']}]\n{c['text']}" for c in chunks
        ) if chunks else "General steel quality control knowledge."

        stats_section = ""
        if db_stats:
            stats_section = f"\nCURRENT PRODUCTION STATISTICS:\n{json.dumps(db_stats, indent=2)}"

        system_prompt = f"""You are DefectSense AI, an expert quality control assistant for steel manufacturing.
You have access to technical documentation about steel surface defects and real-time production statistics.
Answer questions about defects, quality trends, and actionable recommendations.
Keep responses concise and helpful (2-4 sentences unless more detail is explicitly needed).

TECHNICAL DOCUMENTATION:
{context}
{stats_section}"""

        messages = [{"role": "system", "content": system_prompt}]
        # Include last 6 turns of history for context
        for turn in conversation_history[-6:]:
            messages.append({"role": turn["role"], "content": turn["content"]})
        messages.append({"role": "user", "content": message})

        response = self._complete(
            model=self.groq_model,
            messages=messages,
            max_completion_tokens=1536,
            **({"reasoning_effort": "low"} if self.groq_model.startswith("openai/gpt-oss-") else {}),
            temperature=0.5
        )
        return response.choices[0].message.content.strip()
