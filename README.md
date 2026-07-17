# GenAI-Powered Financial Fraud Detection and Investigation Assistant

A production-style fraud investigation platform that combines machine learning, retrieval-augmented generation, LLM-driven report writing, and a modern banking dashboard to help analysts detect, explain, and investigate suspicious financial transactions.

## Project Overview

The system does more than classify fraud. It helps a fraud analyst answer the full investigation loop:

- Detect suspicious transactions with an ML scoring engine.
- Explain why a transaction is risky in plain English.
- Retrieve banking and RBI policy context with RAG.
- Generate investigation reports, customer emails, and SAR summaries.
- Keep an auditable record of predictions, reports, chats, and fraud logs.
- Present analytics on a polished SaaS-style dashboard.

## Architecture

- Frontend: React, TypeScript, Tailwind CSS, Recharts
- Backend: FastAPI, SQLAlchemy, PostgreSQL, JWT
- ML: scikit-learn, XGBoost, SMOTE, joblib
- GenAI: LangChain-compatible LLM service, RAG with Sentence Transformers + FAISS
- Deployment: Docker, Render, Vercel

See [docs/architecture.md](docs/architecture.md) for the full system view.

## Screenshots Placeholder

Add your screenshots here before submission:

- Login screen
- Fraud dashboard
- Transaction investigation detail
- RAG chat assistant
- Report generation output

## Folder Structure

- [frontend/](frontend/)
- [backend/](backend/)
- [ml/](ml/)
- [rag/](rag/)
- [database/](database/)
- [agents/](agents/)
- [docs/](docs/)

See [docs/file-guide.md](docs/file-guide.md) for module-by-module notes.

## Installation

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 16+

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Database

Use the schema in [database/schema.sql](database/schema.sql) or let the backend auto-create tables on startup for local development.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL`, `SECRET_KEY`, and optional LLM keys.
3. Start PostgreSQL.
4. Run the backend.
5. Start the frontend.
6. Log in with the demo analyst account from `.env`.

## API Documentation

Key endpoints:

- `POST /login`
- `POST /predict`
- `POST /upload`
- `GET /dashboard`
- `GET /analytics`
- `GET /fraud-history`
- `POST /chat`
- `POST /generate-report`
- `POST /generate-email`

Full details are in [docs/api.md](docs/api.md).

## ML Pipeline

Train the fraud model with the scripts in [ml/scripts/](ml/scripts/):

```bash
python ml/scripts/train_fraud_model.py path/to/credit_card_fraud.csv
```

This script performs:

- Data cleaning and feature preparation
- Train/test split
- SMOTE balancing
- Model comparison
- Hyperparameter tuning
- Precision, recall, F1, and ROC AUC evaluation
- Model serialization with joblib

## RAG Pipeline

Build the policy knowledge index with:

```bash
python rag/build_index.py
```

The knowledge base currently includes:

- RBI fraud guidelines
- AML guidelines
- Cybersecurity best practices
- Internal bank investigation policy

## Deployment Guide

### Docker Compose

```bash
docker compose up --build
```

### Render

Use [render.yaml](render.yaml) for the backend and static frontend configuration.

### Vercel

Deploy the frontend as a static site with [vercel.json](vercel.json).

## Future Improvements

- Add true streaming responses over WebSockets or SSE.
- Integrate OCR for bank statements.
- Add speech-to-text voice investigation.
- Expand multi-language customer communications.
- Add a richer RBAC model for analyst, supervisor, and compliance roles.
- Add scheduled daily fraud summary jobs.

## Running Tests

```bash
cd backend
pytest
```

## Notes

The app is designed to run in demo mode out of the box with seeded credentials. For production, replace the demo user flow with your identity provider and harden the deployment secrets.
