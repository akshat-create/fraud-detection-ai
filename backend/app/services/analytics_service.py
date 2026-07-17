from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.entities import Prediction, Transaction


class AnalyticsService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def dashboard(self) -> dict[str, Any]:
        total_transactions = self.db.scalar(select(func.count(Transaction.id))) or 0
        fraud_transactions = self.db.scalar(select(func.count(Prediction.id)).where(Prediction.is_fraud.is_(True))) or 0
        fraud_rate = float((fraud_transactions / total_transactions) * 100) if total_transactions else 0.0
        high_risk_accounts = self._high_risk_accounts()
        recent_alerts = self._recent_alerts()
        risk_score_distribution = self._risk_distribution()
        top_fraud_locations = self._fraud_locations()
        fraud_timeline = self._fraud_timeline()
        fraud_by_merchant = self._grouped("merchant")
        fraud_by_country = self._grouped("country")
        hourly_fraud_activity = self._hourly_activity()
        return {
            "total_transactions": int(total_transactions),
            "fraud_transactions": int(fraud_transactions),
            "fraud_rate": round(fraud_rate, 2),
            "high_risk_accounts": int(high_risk_accounts),
            "recent_alerts": recent_alerts,
            "risk_score_distribution": risk_score_distribution,
            "top_fraud_locations": top_fraud_locations,
            "fraud_timeline": fraud_timeline,
            "fraud_by_merchant": fraud_by_merchant,
            "fraud_by_country": fraud_by_country,
            "hourly_fraud_activity": hourly_fraud_activity,
            "generated_at": datetime.now(timezone.utc),
        }

    def _high_risk_accounts(self) -> int:
        statement = (
            select(Transaction.account_id, func.count(Prediction.id).label("frauds"))
            .join(Prediction, Prediction.transaction_id == Transaction.id)
            .where(Prediction.is_fraud.is_(True))
            .group_by(Transaction.account_id)
            .having(func.count(Prediction.id) >= 2)
        )
        return len(self.db.execute(statement).all())

    def _recent_alerts(self) -> list[dict[str, Any]]:
        statement = (
            select(Transaction, Prediction)
            .join(Prediction, Prediction.transaction_id == Transaction.id)
            .where(Prediction.is_fraud.is_(True))
            .order_by(Prediction.created_at.desc())
            .limit(8)
        )
        alerts = []
        for transaction, prediction in self.db.execute(statement).all():
            alerts.append(
                {
                    "transaction_id": transaction.transaction_id,
                    "merchant": transaction.merchant,
                    "amount": transaction.amount,
                    "risk_score": prediction.risk_score,
                    "fraud_type": prediction.fraud_type,
                    "created_at": prediction.created_at,
                }
            )
        return alerts

    def _risk_distribution(self) -> list[dict[str, Any]]:
        rows = self.db.execute(select(Prediction.risk_score)).scalars().all()
        buckets = defaultdict(int)
        for score in rows:
            if score < 20:
                buckets["0-19"] += 1
            elif score < 40:
                buckets["20-39"] += 1
            elif score < 60:
                buckets["40-59"] += 1
            elif score < 80:
                buckets["60-79"] += 1
            else:
                buckets["80-100"] += 1
        return [{"bucket": bucket, "count": count} for bucket, count in sorted(buckets.items())]

    def _fraud_locations(self) -> list[dict[str, Any]]:
        statement = (
            select(Transaction.country, func.count(Prediction.id).label("count"))
            .join(Prediction, Prediction.transaction_id == Transaction.id)
            .where(Prediction.is_fraud.is_(True))
            .group_by(Transaction.country)
            .order_by(func.count(Prediction.id).desc())
            .limit(10)
        )
        return [{"country": country or "Unknown", "count": int(count)} for country, count in self.db.execute(statement).all()]

    def _fraud_timeline(self) -> list[dict[str, Any]]:
        rows = (
            self.db.execute(
                select(func.date(Transaction.transaction_time), func.count(Prediction.id))
                .join(Prediction, Prediction.transaction_id == Transaction.id)
                .where(Prediction.is_fraud.is_(True))
                .group_by(func.date(Transaction.transaction_time))
                .order_by(func.date(Transaction.transaction_time))
            )
            .all()
        )
        return [{"date": str(date), "count": int(count)} for date, count in rows]

    def _grouped(self, field: str) -> list[dict[str, Any]]:
        column = getattr(Transaction, field)
        statement = (
            select(column, func.count(Prediction.id).label("count"))
            .join(Prediction, Prediction.transaction_id == Transaction.id)
            .where(Prediction.is_fraud.is_(True))
            .group_by(column)
            .order_by(func.count(Prediction.id).desc())
            .limit(10)
        )
        return [{field: value or "Unknown", "count": int(count)} for value, count in self.db.execute(statement).all()]

    def _hourly_activity(self) -> list[dict[str, Any]]:
        rows = self.db.execute(
            select(func.extract("hour", Transaction.transaction_time).label("hour"), func.count(Prediction.id))
            .join(Prediction, Prediction.transaction_id == Transaction.id)
            .where(Prediction.is_fraud.is_(True))
            .group_by("hour")
            .order_by("hour")
        ).all()
        return [{"hour": int(hour), "count": int(count)} for hour, count in rows]
