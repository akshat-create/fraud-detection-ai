from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np

from app.core.config import get_settings


@dataclass
class FraudResult:
    is_fraud: bool
    probability: float
    risk_score: int
    fraud_type: str
    explanation: str
    model_version: str
    feature_snapshot: dict[str, Any]


class FraudEngine:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.model = self._load_model()
        self.model_version = "heuristic-v1" if self.model is None else "joblib-model"

    def _load_model(self):
        model_path = Path(self.settings.model_path)
        if model_path.exists():
            try:
                return joblib.load(model_path)
            except Exception:
                return None
        return None

    def _extract_features(self, transaction: dict[str, Any], user_stats: dict[str, Any] | None = None) -> dict[str, float]:
        user_stats = user_stats or {}
        txn_time = transaction.get("transaction_time")
        hour = txn_time.hour if isinstance(txn_time, datetime) else 12
        amount = float(transaction.get("amount", 0.0))
        avg_amount = float(user_stats.get("avg_amount", amount or 1.0))
        max_amount = float(user_stats.get("max_amount", amount or 1.0))
        amount_ratio = amount / max(avg_amount, 1.0)
        high_risk_merchants = {"crypto", "gift cards", "money transfer", "wire", "gambling"}
        merchant_category = str(transaction.get("merchant_category", "unknown")).lower()
        night_flag = 1.0 if hour <= 5 or hour >= 23 else 0.0
        international_flag = 1.0 if transaction.get("is_international") else 0.0
        high_value_flag = 1.0 if transaction.get("is_high_value") else 0.0
        new_device_flag = 1.0 if not transaction.get("device_id") or user_stats.get("device_id") not in {None, transaction.get("device_id")} else 0.0
        geo_risk_flag = 1.0 if transaction.get("country") and transaction.get("country") not in {user_stats.get("home_country"), "US", "IN", "GB", "DE"} else 0.0
        merchant_risk_flag = 1.0 if merchant_category in high_risk_merchants else 0.0
        return {
            "amount": amount,
            "amount_ratio": amount_ratio,
            "max_amount": max_amount,
            "hour": float(hour),
            "night_flag": night_flag,
            "international_flag": international_flag,
            "high_value_flag": high_value_flag,
            "new_device_flag": new_device_flag,
            "geo_risk_flag": geo_risk_flag,
            "merchant_risk_flag": merchant_risk_flag,
        }

    def _heuristic_probability(self, features: dict[str, float]) -> float:
        score = 0.05
        score += min(features["amount_ratio"] / 4.0, 0.30)
        score += 0.15 * features["night_flag"]
        score += 0.20 * features["international_flag"]
        score += 0.15 * features["high_value_flag"]
        score += 0.20 * features["new_device_flag"]
        score += 0.15 * features["geo_risk_flag"]
        score += 0.15 * features["merchant_risk_flag"]
        return float(np.clip(score, 0.01, 0.99))

    def _fraud_type(self, features: dict[str, float]) -> str:
        if features["merchant_risk_flag"] and features["international_flag"]:
            return "card_not_present"
        if features["night_flag"] and features["new_device_flag"]:
            return "account_takeover"
        if features["geo_risk_flag"]:
            return "cross_border_fraud"
        if features["amount_ratio"] > 3:
            return "unusual_spend_pattern"
        return "suspicious_activity"

    def _explanation(self, transaction: dict[str, Any], features: dict[str, float]) -> str:
        reasons = []
        if features["amount_ratio"] > 2.5:
            reasons.append("the amount is significantly higher than the account's normal transaction size")
        if features["night_flag"]:
            reasons.append("it occurred during unusual late-night hours")
        if features["new_device_flag"]:
            reasons.append("it originated from an unseen device")
        if features["geo_risk_flag"]:
            reasons.append("it came from a country outside the customer's usual geography")
        if features["merchant_risk_flag"]:
            reasons.append("the merchant category is commonly abused in fraud cases")
        if features["international_flag"]:
            reasons.append("the transaction is international")
        if not reasons:
            reasons.append("its feature pattern differs from the account's historical spending profile")
        merchant = transaction.get("merchant", "the merchant")
        return f"This transaction at {merchant} is suspicious because " + ", and ".join(reasons) + "."

    def score(self, transaction: dict[str, Any], user_stats: dict[str, Any] | None = None) -> FraudResult:
        features = self._extract_features(transaction, user_stats)
        heuristic_probability = self._heuristic_probability(features)
        probability = heuristic_probability
        model_used = False
        if self.model is not None:
            try:
                feature_vector = np.array([list(features.values())], dtype=float)
                if hasattr(self.model, "predict_proba"):
                    probability = float(self.model.predict_proba(feature_vector)[0][1])
                    model_used = True
                elif hasattr(self.model, "decision_function"):
                    decision = float(self.model.decision_function(feature_vector)[0])
                    probability = float(1 / (1 + np.exp(-decision)))
                    model_used = True
            except Exception:
                probability = heuristic_probability
        final_probability = float(np.clip((probability * 0.7) + (heuristic_probability * 0.3), 0.01, 0.99))
        risk_score = int(round(final_probability * 100))
        is_fraud = final_probability >= 0.65
        fraud_type = self._fraud_type(features) if is_fraud else "benign"
        explanation = self._explanation(transaction, features) if is_fraud else "The transaction appears consistent with the user's usual payment behavior."
        if model_used:
            model_version = "model+heuristic"
        else:
            model_version = self.model_version
        return FraudResult(
            is_fraud=is_fraud,
            probability=final_probability,
            risk_score=risk_score,
            fraud_type=fraud_type,
            explanation=explanation,
            model_version=model_version,
            feature_snapshot={**features, "scored_at": datetime.now(timezone.utc).isoformat()},
        )
