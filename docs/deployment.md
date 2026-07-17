# Deployment Guide

## Local Docker

```bash
docker compose up --build
```

## Render Backend

- Use the root `Dockerfile`.
- Set `DATABASE_URL`, `SECRET_KEY`, and optional LLM keys.
- Confirm `/health` responds before connecting the frontend.

## Vercel Frontend

- Point the app to the backend URL via `VITE_API_URL`.
- Use the frontend directory as the build root if deploying separately.

## Environment Variables

- `DATABASE_URL`
- `SECRET_KEY`
- `LLM_PROVIDER`
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- `VITE_API_URL`

## Production Notes

- Replace demo credentials with a real identity provider.
- Move secrets into the platform secret manager.
- Store ML artifacts and FAISS indexes in durable object storage if you retrain frequently.
