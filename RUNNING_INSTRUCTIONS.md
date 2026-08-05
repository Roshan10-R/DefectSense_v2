# DefectSense — Running Instructions

This document covers exactly what YOU need to do manually and what is already done.

---

## WHAT IS ALREADY DONE (nothing to change)

- YOLOv8n model trained, ONNX exported at:
  runs/detect/models/training/defectsense_v1-6/weights/best.onnx
- All 4 services fully implemented:
  python-inference/ | rag-service/ | backend/ | frontend/
- Docker + docker-compose configured
- NeonDB schema (auto-creates on first backend start)

---

## WHAT YOU MUST DO MANUALLY (3 things)

### 1. Get a NeonDB connection string (free)

a. Go to https://neon.tech and sign up
b. Create a new project, name it "defectsense"
c. On the dashboard, click "Connection Details"
d. Copy the connection string — looks like:
   postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/defectsense?sslmode=require
e. Keep it handy for step 3

### 2. Get a Groq API key (free)

a. Go to https://console.groq.com and sign up
b. Click "API Keys" → "Create API Key"
c. Copy the key — starts with "gsk_"
d. Keep it handy for step 3

### 3. Create your .env files

**For Docker (root .env):**
```
cp .env.example .env
```
Then open .env and fill in:
```
DATABASE_URL=postgresql://your-connection-string-from-neon
GROQ_API_KEY=gsk_your-groq-key
```

**For local development (backend/.env):**
```
cp backend/.env.example backend/.env
```
Fill in backend/.env:
```
DATABASE_URL=postgresql://your-connection-string-from-neon
PORT=3001
INFERENCE_URL=http://localhost:8001
RAG_URL=http://localhost:8002
```

**For local development (rag-service/.env):**
```
cp rag-service/.env.example rag-service/.env
```
Fill in rag-service/.env:
```
GROQ_API_KEY=gsk_your-groq-key
```

---

## OPTION A: Run with Docker (recommended for demo)

Requires Docker Desktop installed (https://docs.docker.com/get-docker/).

```bash
# From project root (after filling .env)
docker-compose up --build
```

First build: 10-15 minutes (downloads embedding model, installs deps)
After first build: ~30 seconds

Open: http://localhost

To stop:
```bash
docker-compose down
```

---

## OPTION B: Run Locally (for development)

Requires:
- conda with Python 3.11 environment named "defectsense"
  (the one you used for training — already has PyTorch + ultralytics)
- Node.js 18+ installed (check: node --version)
- backend/.env and rag-service/.env filled in (see step 3 above)

Install additional Python deps (one time):
```bash
conda activate defectsense
pip install fastapi uvicorn python-multipart onnxruntime-gpu opencv-python
pip install sentence-transformers faiss-cpu groq python-dotenv
```

Install Node deps (one time):
```bash
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

Then open 4 separate terminals, all from the project root:

**Terminal 1 — Inference service**
```bash
conda activate defectsense
uvicorn python-inference.inference_server:app --port 8001 --reload
```
Verify: http://localhost:8001/health → {"status":"ok"}

**Terminal 2 — RAG service**
```bash
conda activate defectsense
cd rag-service
uvicorn rag_server:app --port 8002 --reload
```
Wait for: "FAISS index ready: XX chunks"
Verify: http://localhost:8002/health → {"documents_indexed": 40+}

**Terminal 3 — Backend**
```bash
cd backend
npm run dev
```
Wait for: "NeonDB tables initialized" and "DefectSense backend running on http://localhost:3001"
Verify: http://localhost:3001/health

**Terminal 4 — Frontend**
```bash
cd frontend
npm run dev
```
Open: http://localhost:5173

---

## USING THE APP

1. Open the dashboard (http://localhost or http://localhost:5173)
2. Drag and drop any image from data/raw/test/images/ onto the upload area
   (or use the "Browse File" button)
3. Detection result appears within ~1 second
4. AI explanation appears in the purple panel within 2-3 seconds
5. Defect distribution chart updates automatically
6. Use the chat panel to ask questions:
   - "What causes crazing defects?"
   - "When should I reject a part?"
   - "What is our most common defect this week?"

---

## TROUBLESHOOTING

**"Could not decode image"**
→ Make sure you're uploading JPEG, PNG, or BMP files

**"Detection failed. Is the inference service running?"**
→ Start Terminal 1 (inference service on port 8001)

**"RAG service unavailable"**
→ Start Terminal 2 (RAG service on port 8002) and check GROQ_API_KEY in rag-service/.env

**"NeonDB connection failed"**
→ Check DATABASE_URL in backend/.env — must include ?sslmode=require at the end

**docker-compose: port already in use**
→ Something is already running on port 80, 3001, 8001, or 8002
→ Run: docker-compose down, then stop the conflicting process

**RAG service takes long to start**
→ First run downloads all-MiniLM-L6-v2 embedding model (~90MB) — wait for
   "FAISS index ready" in the terminal before uploading images

---

## PUSHING TO GITHUB

```bash
# From project root
git add .
git commit -m "Complete DefectSense: YOLOv8n defect detection + RAG reasoning + React dashboard"
git push origin main
```

Note: .onnx, .pt, data/ are in .gitignore (too large for GitHub).
If you want to share the model, use Git LFS:
```bash
git lfs install
git lfs track "*.onnx" "*.pt"
git add .gitattributes
```
