from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import User
from app.schemas.chat import ChatRequest
from app.services.agent_service import FraudInvestigationAgent

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("")
def chat(payload: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    agent = FraudInvestigationAgent(db)
    return agent.answer_question(payload.question, payload.transaction_id, current_user.id)
