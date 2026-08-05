FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y build-essential curl && rm -rf /var/lib/apt/lists/*
COPY rag-service/requirements-rag.txt .
RUN pip install --no-cache-dir -r requirements-rag.txt
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"
COPY rag-service/ ./rag-service/
EXPOSE 8002
CMD ["uvicorn", "rag-service.rag_server:app", "--host", "0.0.0.0", "--port", "8002"]
