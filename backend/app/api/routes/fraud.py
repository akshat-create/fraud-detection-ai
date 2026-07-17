from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import User
from app.schemas.transactions import TransactionCreate
from app.services.agent_service import FraudInvestigationAgent

router = APIRouter(prefix="/predict", tags=["fraud"])


@router.post("")
def predict_transaction(payload: TransactionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    agent = FraudInvestigationAgent(db)
    return agent.process_transaction(payload.model_dump(), current_user.id)
