from datetime import datetime
from typing import Any

from pydantic import BaseModel


class MetricCard(BaseModel):
    label: str
    value: str
    delta: str | None = None


class DashboardResponse(BaseModel):
    total_transactions: int
    fraud_transactions: int
    fraud_rate: float
    high_risk_accounts: int
    recent_alerts: list[dict[str, Any]]
    risk_score_distribution: list[dict[str, Any]]
    top_fraud_locations: list[dict[str, Any]]
    fraud_timeline: list[dict[str, Any]]
    fraud_by_merchant: list[dict[str, Any]]
    fraud_by_country: list[dict[str, Any]]
    hourly_fraud_activity: list[dict[str, Any]]
    generated_at: datetime
