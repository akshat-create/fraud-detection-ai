from app.services.fraud_engine import FraudEngine


def test_fraud_engine_detects_high_risk_transaction():
    engine = FraudEngine()
    transaction = {
        "transaction_id": "TXN1203",
        "account_id": "ACC1",
        "amount": 12500.0,
        "merchant": "Global Gift Cards",
        "merchant_category": "gift cards",
        "country": "BR",
        "device_id": "new-device",
        "transaction_time": __import__("datetime").datetime(2026, 7, 16, 2, 14),
        "is_international": True,
        "is_high_value": True,
    }
    result = engine.score(transaction, {"avg_amount": 250.0, "max_amount": 600.0, "device_id": "known-device", "home_country": "US"})
    assert result.risk_score >= 65
    assert result.is_fraud is True
    assert "suspicious" in result.explanation.lower()
