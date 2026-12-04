# Xesora AI
Agentic hybrid-RAG and CNN vision platform by Nikhil Chary Sriramoju. MIT licensed.

## Features
v4: weather and Wikipedia tools, Telugu/Hindi, AI Studio (FLUX.1), knowledge map. Streaming agent with guardrails, calculator tool and answer cache; BM25 + embeddings hybrid RAG with citations; ResNet-50 vision on Workers AI; token-protected ingestion; evals dashboard; PWA; CI.

## Deploy free on Cloudflare Workers
`wrangler.toml` serves `dist/` and routes `/api/*` through `worker.js`. Deploy command `npx wrangler deploy`. Secrets: `GROQ_API_KEY`, `ADMIN_TOKEN` (optional `GROQ_MODEL`). Persistent knowledge base: create a KV namespace and run `scripts/enable-kv.sh <id>`.

## Docker (lite: BM25, optional MobileNetV3)
`docker compose up --build` then http://localhost:8000

## Develop
`python build.py` regenerates `dist/` from `src/` and `build.py`. `node scripts/test-functions.mjs` runs tests. `scripts/set-domain.sh https://yourdomain.com` sets the canonical domain.
