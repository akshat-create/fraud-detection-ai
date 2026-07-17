from typing import Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str
    transaction_id: str | None = None
    context_mode: str = "auto"


class ChatResponse(BaseModel):
    answer: str
    sources: list[dict[str, Any]] = Field(default_factory=list)
    transaction_id: str | None = None
