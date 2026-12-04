# Xesora AI
Agentic hybrid-RAG and CNN vision platform by Nikhil Chary Sriramoju. MIT licensed.

## Features
v4: weather and Wikipedia tools, Telugu/Hindi, AI Studio (FLUX.1), knowledge map. Streaming agent with guardrails, calculator tool and answer cache; BM25 + embeddings hybrid RAG with citations; ResNet-50 vision on Workers AI; token-protected ingestion; evals dashboard; PWA; CI.

## Deploy free on Cloudflare Pages
Build command empty, output `dist`. Bindings: Workers AI as `AI`, KV as `KB`. Secrets: `GROQ_API_KEY`, `ADMIN_TOKEN` (optional `GROQ_MODEL`).

## Docker (lite: BM25, optional MobileNetV3)
`docker compose up --build` then http://localhost:8000

## Develop
`python build.py` regenerates `dist/` from `src/` and `build.py`. `node scripts/test-functions.mjs` runs tests. `scripts/set-domain.sh https://yourdomain.com` sets the canonical domain.
