from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import User
from app.schemas.transactions import TransactionCreate, TransactionResponse
from app.services.transaction_service import TransactionService

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TransactionResponse:
    transaction = TransactionService(db).create(payload, current_user.id)
    return TransactionResponse.model_validate(transaction)


@router.get("", response_model=list[TransactionResponse])
def list_transactions(limit: int = 100, offset: int = 0, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[TransactionResponse]:
    transactions = TransactionService(db).list(limit=limit, offset=offset)
    return [TransactionResponse.model_validate(transaction) for transaction in transactions]


@router.get("/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TransactionResponse:
    transaction = TransactionService(db).get(transaction_id)
    return TransactionResponse.model_validate(transaction)


@router.put("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(transaction_id: str, payload: TransactionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TransactionResponse:
    transaction = TransactionService(db).update(transaction_id, payload)
    return TransactionResponse.model_validate(transaction)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Response:
    TransactionService(db).delete(transaction_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
