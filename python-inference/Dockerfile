FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y \
    libglib2.0-0 libsm6 libxext6 libxrender-dev libgomp1 curl \
    && rm -rf /var/lib/apt/lists/*
COPY python-inference/requirements-inference.txt .
RUN pip install --no-cache-dir -r requirements-inference.txt
COPY python-inference/ ./python-inference/
COPY runs/ ./runs/
EXPOSE 8001
CMD ["sh", "-c", "exec uvicorn python-inference.inference_server:app --host 0.0.0.0 --port ${PORT:-8001}"]
