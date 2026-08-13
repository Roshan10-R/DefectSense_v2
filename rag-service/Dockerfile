FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements-rag.txt .

RUN pip install --no-cache-dir -r requirements-rag.txt

RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"

COPY . .

EXPOSE 8002

CMD ["sh", "-c", "uvicorn rag_server:app --host 0.0.0.0 --port ${PORT:-8002}"]
