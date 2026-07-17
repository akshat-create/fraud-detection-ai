from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ReportRequest(BaseModel):
    transaction_id: str
    include_sar: bool = True
    include_email: bool = True
    include_internal_report: bool = True


class EmailRequest(BaseModel):
    transaction_id: str
    customer_name: str | None = None
    customer_email: str | None = None


class ReportResponse(BaseModel):
    report_type: str
    title: str
    content: str
    transaction_id: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime
