# Architecture

## High-Level Flow

1. Analyst logs in with JWT-based authentication.
2. A transaction is uploaded or submitted for scoring.
3. The ML fraud engine computes a probability, risk score, and fraud type.
4. The agent retrieves RBI/AML/security policy context from the RAG index.
5. The LLM generates an explanation, reports, SAR summary, and customer-safe email.
6. Results are stored in PostgreSQL and surfaced on the dashboard.

## Backend Layers

- API layer: FastAPI routes, request validation, and auth dependencies
- Service layer: fraud scoring, RAG, report generation, analytics, orchestration
- Data layer: SQLAlchemy models and PostgreSQL schema
- ML layer: training and inference scripts under `ml/scripts/`
- Knowledge layer: policy documents under `rag/knowledge_base/`

## Frontend Layers

- Routing and auth guard in `frontend/src/App.tsx`
- Layout shell in `frontend/src/components/Layout.tsx`
- Dashboard and chart pages under `frontend/src/pages/`
- UI primitives in `frontend/src/components/ui/`

## Persistence Model

Normalized tables:

- users
- transactions
- predictions
- reports
- chats
- fraud_logs

## AI Orchestration

The fraud investigation agent executes this sequence:

- Receive transaction
- Predict fraud
- Build explanation
- Retrieve policy context
- Generate reports
- Persist outputs
- Answer follow-up analyst questions

## Deployment Topology

- Frontend: Vercel static build or Render static site
- Backend: Render Docker service or local Docker Compose
- Database: PostgreSQL 16
