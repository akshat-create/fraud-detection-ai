# File Guide

## Root

- `README.md`: project overview and setup
- `Dockerfile`: backend container build from repository root
- `docker-compose.yml`: local full-stack orchestration
- `render.yaml`: Render deployment config
- `vercel.json`: frontend deployment config

## Backend

- `backend/app/main.py`: FastAPI app bootstrap, routers, and demo user seed
- `backend/app/core/`: settings, logging, security helpers
- `backend/app/db/`: SQLAlchemy engine and Base setup
- `backend/app/models/`: normalized database entities
- `backend/app/schemas/`: request/response contracts
- `backend/app/services/`: fraud engine, RAG, report generation, analytics, orchestration
- `backend/app/api/routes/`: REST endpoints
- `backend/app/tests/`: backend unit tests

## ML

- `ml/scripts/train_fraud_model.py`: training pipeline
- `ml/scripts/infer_fraud.py`: inference helper
- `ml/scripts/generate_demo_dataset.py`: demo dataset generator

## RAG

- `rag/knowledge_base/`: policy documents
- `rag/build_index.py`: index builder

## Frontend

- `frontend/src/App.tsx`: route config and auth gate
- `frontend/src/components/`: layout, cards, and UI primitives
- `frontend/src/pages/`: dashboard and workflow screens
- `frontend/src/lib/api.ts`: backend API client
- `frontend/src/styles/globals.css`: theme and design tokens
