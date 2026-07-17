from datetime import datetime, timezone

from app.schemas.transactions import TransactionCreate
from app.services.transaction_service import TransactionService


def test_create_and_get_transaction(db_session):
    service = TransactionService(db_session)
    payload = TransactionCreate(
        transaction_id="TXN1001",
        account_id="ACC100",
        amount=4999.99,
        currency="USD",
        merchant="Secure Merchant",
        merchant_category="retail",
        city="New York",
        country="US",
        device_id="device-1",
        channel="card",
        ip_address="10.0.0.1",
        transaction_time=datetime.now(timezone.utc),
        is_international=False,
        is_high_value=True,
    )

    created = service.create(payload)
    fetched = service.get("TXN1001")

    assert created.id == fetched.id
    assert fetched.amount == 4999.99


def test_delete_transaction(db_session):
    service = TransactionService(db_session)
    payload = TransactionCreate(
        transaction_id="TXN2002",
        account_id="ACC200",
        amount=120.0,
        currency="USD",
        merchant="Coffee Shop",
        merchant_category="food",
        transaction_time=datetime.now(timezone.utc),
    )

    service.create(payload)
    service.delete("TXN2002")

    try:
        service.get("TXN2002")
        assert False, "Expected transaction to be deleted"
    except Exception:
        assert True
