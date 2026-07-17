from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.entities import Transaction
from app.schemas.transactions import TransactionCreate


class TransactionService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, payload: TransactionCreate, user_id: str | None = None) -> Transaction:
        if self.get_by_transaction_id(payload.transaction_id):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Transaction already exists")
        transaction = Transaction(**payload.model_dump(), user_id=user_id)
        self.db.add(transaction)
        self.db.commit()
        self.db.refresh(transaction)
        return transaction

    def list(self, limit: int = 100, offset: int = 0) -> list[Transaction]:
        return self.db.query(Transaction).order_by(Transaction.transaction_time.desc()).offset(offset).limit(limit).all()

    def get(self, transaction_id: str) -> Transaction:
        transaction = self.get_by_transaction_id(transaction_id)
        if transaction is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
        return transaction

    def update(self, transaction_id: str, payload: TransactionCreate) -> Transaction:
        transaction = self.get(transaction_id)
        updates = payload.model_dump()
        for key, value in updates.items():
            setattr(transaction, key, value)
        self.db.commit()
        self.db.refresh(transaction)
        return transaction

    def delete(self, transaction_id: str) -> None:
        transaction = self.get(transaction_id)
        self.db.delete(transaction)
        self.db.commit()

    def get_by_transaction_id(self, transaction_id: str) -> Transaction | None:
        return self.db.query(Transaction).filter(Transaction.transaction_id == transaction_id).first()
