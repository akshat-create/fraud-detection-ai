from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from app.models.entities import Chat, FraudLog, Prediction, Report, Transaction, User
from app.services.fraud_engine import FraudEngine
from app.services.rag_service import RAGService
from app.services.report_service import ReportService


class FraudInvestigationAgent:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.fraud_engine = FraudEngine()
        self.rag = RAGService()
        self.report_service = ReportService()

    def _user_stats(self, account_id: str) -> dict[str, Any]:
        transactions = (
            self.db.query(Transaction)
            .filter(Transaction.account_id == account_id)
            .order_by(Transaction.transaction_time.desc())
            .limit(25)
            .all()
        )
        if not transactions:
            return {"avg_amount": 0.0, "max_amount": 0.0}
        amounts = [txn.amount for txn in transactions]
        return {
            "avg_amount": sum(amounts) / len(amounts),
            "max_amount": max(amounts),
            "device_id": transactions[0].device_id,
            "home_country": next((txn.country for txn in transactions if txn.country), None),
        }

    def process_transaction(self, transaction_data: dict[str, Any], user_id: str | None = None) -> dict[str, Any]:
        transaction = self._upsert_transaction(transaction_data, user_id)
        stats = self._user_stats(transaction.account_id)
        result = self.fraud_engine.score(transaction_data, stats)
        prediction = self._store_prediction(transaction, result)
        retrieved = self.rag.retrieve(result.explanation)
        investigation_report = self.report_service.build_investigation_report(transaction_data, prediction_to_dict(prediction), [chunk.__dict__ for chunk in retrieved])
        customer_email = self.report_service.build_customer_email(transaction_data, prediction_to_dict(prediction))
        internal_report = self.report_service.build_internal_report(transaction_data, prediction_to_dict(prediction))
        sar_report = self.report_service.build_sar(transaction_data, prediction_to_dict(prediction)) if result.is_fraud else None
        self._store_report(user_id, transaction.id, investigation_report)
        self._store_report(user_id, transaction.id, customer_email)
        self._store_report(user_id, transaction.id, internal_report)
        if sar_report:
            self._store_report(user_id, transaction.id, sar_report)
        self._log_event(transaction.id, "prediction_created", {"risk_score": result.risk_score, "is_fraud": result.is_fraud})
        return {
            "transaction": transaction_to_dict(transaction),
            "prediction": prediction_to_dict(prediction),
            "plain_english_explanation": result.explanation,
            "investigation_report": investigation_report,
            "customer_email": customer_email,
            "internal_report": internal_report,
            "sar_report": sar_report,
            "retrieved_context": [chunk.__dict__ for chunk in retrieved],
        }

    def answer_question(self, question: str, transaction_id: str | None = None, user_id: str | None = None) -> dict[str, Any]:
        transaction_context = None
        if transaction_id:
            transaction = self.db.query(Transaction).filter(Transaction.transaction_id == transaction_id).first()
            if transaction:
                transaction_context = transaction_to_dict(transaction)
        response = self.rag.answer(question, transaction_context)
        chat = Chat(user_id=user_id, transaction_id=transaction_context["id"] if transaction_context else None, question=question, answer=response["answer"], context={"sources": response["sources"]})
        self.db.add(chat)
        self.db.commit()
        return {"answer": response["answer"], "sources": response["sources"], "transaction_id": transaction_id}

    def _upsert_transaction(self, data: dict[str, Any], user_id: str | None) -> Transaction:
        transaction = self.db.query(Transaction).filter(Transaction.transaction_id == data["transaction_id"]).first()
        payload = {k: v for k, v in data.items() if k in Transaction.__table__.columns.keys()}
        if transaction:
            for key, value in payload.items():
                setattr(transaction, key, value)
            transaction.user_id = user_id
        else:
            transaction = Transaction(user_id=user_id, **payload)
            self.db.add(transaction)
        self.db.commit()
        self.db.refresh(transaction)
        return transaction

    def _store_prediction(self, transaction: Transaction, result) -> Prediction:
        prediction = self.db.query(Prediction).filter(Prediction.transaction_id == transaction.id).first()
        if prediction is None:
            prediction = Prediction(transaction_id=transaction.id, is_fraud=result.is_fraud, probability=result.probability, risk_score=result.risk_score, fraud_type=result.fraud_type, explanation=result.explanation, model_version=result.model_version, feature_snapshot=result.feature_snapshot)
            self.db.add(prediction)
        else:
            prediction.is_fraud = result.is_fraud
            prediction.probability = result.probability
            prediction.risk_score = result.risk_score
            prediction.fraud_type = result.fraud_type
            prediction.explanation = result.explanation
            prediction.model_version = result.model_version
            prediction.feature_snapshot = result.feature_snapshot
        self.db.commit()
        self.db.refresh(prediction)
        return prediction

    def _store_report(self, user_id: str | None, transaction_id: str, report_payload: dict[str, Any]) -> None:
        report = Report(
            transaction_id=transaction_id,
            report_type=report_payload["report_type"],
            title=report_payload["title"],
            content=report_payload["content"],
            created_by=user_id,
            status="generated",
        )
        self.db.add(report)
        self.db.commit()

    def _log_event(self, transaction_id: str, event_type: str, payload: dict[str, Any]) -> None:
        self.db.add(FraudLog(transaction_id=transaction_id, event_type=event_type, severity="info", payload=payload))
        self.db.commit()


def transaction_to_dict(transaction: Transaction) -> dict[str, Any]:
    return {
        "id": transaction.id,
        "transaction_id": transaction.transaction_id,
        "account_id": transaction.account_id,
        "amount": transaction.amount,
        "currency": transaction.currency,
        "merchant": transaction.merchant,
        "merchant_category": transaction.merchant_category,
        "city": transaction.city,
        "country": transaction.country,
        "device_id": transaction.device_id,
        "channel": transaction.channel,
        "ip_address": transaction.ip_address,
        "transaction_time": transaction.transaction_time,
        "is_international": transaction.is_international,
        "is_high_value": transaction.is_high_value,
        "metadata_json": transaction.metadata_json,
    }


def prediction_to_dict(prediction: Prediction) -> dict[str, Any]:
    return {
        "transaction_id": prediction.transaction_id,
        "is_fraud": prediction.is_fraud,
        "probability": prediction.probability,
        "risk_score": prediction.risk_score,
        "fraud_type": prediction.fraud_type,
        "explanation": prediction.explanation,
        "model_version": prediction.model_version,
        "feature_snapshot": prediction.feature_snapshot,
    }
