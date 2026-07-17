from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class TransactionCreate(BaseModel):
    transaction_id: str
    account_id: str
    amount: float = Field(gt=0)
    currency: str = "USD"
    merchant: str
    merchant_category: str = "unknown"
    city: str | None = None
    country: str | None = None
    device_id: str | None = None
    channel: str = "card"
    ip_address: str | None = None
    transaction_time: datetime
    is_international: bool = False
    is_high_value: bool = False
    metadata_json: dict[str, Any] = Field(default_factory=dict)


class TransactionResponse(TransactionCreate):
    id: str
    user_id: str | None = None

    model_config = {"from_attributes": True}


class PredictionResponse(BaseModel):
    transaction_id: str
    is_fraud: bool
    probability: float
    risk_score: int
    fraud_type: str
    explanation: str
    model_version: str
    feature_snapshot: dict[str, Any]


class BulkUploadResponse(BaseModel):
    inserted: int
    predicted: int
    fraud_count: int
    message: str
