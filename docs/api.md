# API Reference

All protected routes require `Authorization: Bearer <token>`.

## Authentication

### `POST /login`

Request:

```json
{
  "email": "analyst@bank.com",
  "password": "ChangeMe123!"
}
```

Response:

```json
{
  "access_token": "...",
  "token_type": "bearer",
  "user_id": "...",
  "email": "analyst@bank.com",
  "full_name": "Fraud Analyst",
  "role": "analyst"
}
```

## Fraud Detection

### `POST /predict`

Scores a single transaction and generates reports.

### `POST /upload`

Uploads a CSV of transactions for batch scoring.

## Analytics

### `GET /dashboard`

Returns dashboard KPIs and chart datasets.

### `GET /analytics`

Returns the same chart-ready analytics payload for dedicated analytics views.

### `GET /fraud-history`

Returns recent fraud cases with risk scores and explanations.

## GenAI Assistant

### `POST /chat`

Questions the investigator assistant using transaction context and RAG.

### `POST /generate-report`

Generates internal reports and SAR drafts.

### `POST /generate-email`

Generates a customer notification email.
