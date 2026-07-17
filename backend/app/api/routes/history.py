from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import Prediction, Transaction, User

router = APIRouter(tags=["history"])


@router.get("/fraud-history")
def fraud_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        db.query(Transaction, Prediction)
        .join(Prediction, Prediction.transaction_id == Transaction.id)
        .order_by(Prediction.created_at.desc())
        .limit(50)
        .all()
    )
    history = []
    for transaction, prediction in rows:
        history.append(
            {
                "transaction_id": transaction.transaction_id,
                "account_id": transaction.account_id,
                "merchant": transaction.merchant,
                "amount": transaction.amount,
                "country": transaction.country,
                "risk_score": prediction.risk_score,
                "is_fraud": prediction.is_fraud,
                "fraud_type": prediction.fraud_type,
                "explanation": prediction.explanation,
                "created_at": prediction.created_at,
            }
        )
    return {"items": history}
