# Render Free deployment

Create a Render Blueprint from this branch using render.yaml and select Free. Enter GROQ_API_KEY in Render. Keep the generated RAG_SERVICE_KEY private. The keyword mode uses BM25 over the bundled Markdown files and avoids downloading a model. The original semantic mode remains the default for other installations.

Check /health for status ok, retrieval bm25, and a positive documents_indexed count. Deploy the backend code from this revision and set RAG_URL to the HTTPS service origin without /api or a trailing slash. Copy RAG_SERVICE_KEY from Render into the backend secret settings. Never add either key to Vite or Git. If using Compose, explicitly override its backend RAG_URL and pass through RAG_SERVICE_KEY.

Test chat and an inspection explanation through the backend before retiring the old service. Free instances sleep after 15 minutes without traffic. Allow for a cold start. For rollback, restore the previous RAG_URL and backend secret settings.

For a local smoke test, install requirements-render.txt and run python smoke_render.py from rag-service. This uses a mock Groq response.
