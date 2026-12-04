# Xesora AI
Agentic hybrid-RAG + CNN vision platform by Nikhil Chary Sriramoju.

- **Cloudflare (free):** push to GitHub, connect in Cloudflare Pages, build command empty, output `dist`. Bind Workers AI as `AI`, a KV namespace as `KB`; set secrets `GROQ_API_KEY`, `ADMIN_TOKEN`.
- **Docker:** `docker compose up --build` then http://localhost:8000
- **Domain:** `scripts/set-domain.sh https://yourdomain.com` then commit `dist/`.
