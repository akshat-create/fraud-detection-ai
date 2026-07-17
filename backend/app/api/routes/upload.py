import io

import pandas as pd
from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import User
from app.schemas.transactions import BulkUploadResponse, TransactionCreate
from app.services.agent_service import FraudInvestigationAgent

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("", response_model=BulkUploadResponse)
async def upload_transactions(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    content = await file.read()
    frame = pd.read_csv(io.BytesIO(content))
    required_columns = {"transaction_id", "account_id", "amount", "merchant", "transaction_time"}
    if not required_columns.issubset(set(frame.columns)):
        raise HTTPException(status_code=400, detail=f"Missing required columns: {sorted(required_columns - set(frame.columns))}")
    agent = FraudInvestigationAgent(db)
    fraud_count = 0
    for _, row in frame.iterrows():
        payload = row.to_dict()
        payload.setdefault("currency", "USD")
        payload.setdefault("merchant_category", "unknown")
        payload.setdefault("channel", "card")
        payload.setdefault("is_international", False)
        payload.setdefault("is_high_value", False)
        payload["transaction_time"] = pd.to_datetime(payload["transaction_time"]).to_pydatetime()
        transaction = TransactionCreate(**payload)
        result = agent.process_transaction(transaction.model_dump(), current_user.id)
        if result["prediction"]["is_fraud"]:
            fraud_count += 1
    return BulkUploadResponse(inserted=len(frame), predicted=len(frame), fraud_count=fraud_count, message="Upload processed successfully")
