from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import Prediction, Report, Transaction, User
from app.schemas.reports import EmailRequest, ReportRequest
from app.services.agent_service import prediction_to_dict, transaction_to_dict
from app.services.report_service import ReportService

router = APIRouter(tags=["reports"])


@router.post("/generate-report")
def generate_report(payload: ReportRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    transaction = db.query(Transaction).filter(Transaction.transaction_id == payload.transaction_id).first()
    prediction = db.query(Prediction).filter(Prediction.transaction_id == transaction.id).first() if transaction else None
    if transaction is None or prediction is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction or prediction not found")
    service = ReportService()
    internal_report = service.build_investigation_report(transaction_to_dict(transaction), prediction_to_dict(prediction))
    sar_report = service.build_sar(transaction_to_dict(transaction), prediction_to_dict(prediction)) if payload.include_sar else None
    return {"internal_report": internal_report, "sar_report": sar_report}


@router.post("/generate-email")
def generate_email(payload: EmailRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    transaction = db.query(Transaction).filter(Transaction.transaction_id == payload.transaction_id).first()
    prediction = db.query(Prediction).filter(Prediction.transaction_id == transaction.id).first() if transaction else None
    if transaction is None or prediction is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction or prediction not found")
    return ReportService().build_customer_email(transaction_to_dict(transaction), prediction_to_dict(prediction))
