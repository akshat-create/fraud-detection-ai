from fastapi import HTTPException

from app.schemas.users import UserCreate, UserUpdate
from app.services.user_service import UserService


def test_create_and_authenticate_user(db_session):
    service = UserService(db_session)
    user = service.create_user(
        UserCreate(email="analyst@example.com", password="SecurePass123!", full_name="Fraud Analyst", role="analyst")
    )

    assert user.email == "analyst@example.com"
    assert service.authenticate("analyst@example.com", "SecurePass123!").id == user.id


def test_create_duplicate_user_raises(db_session):
    service = UserService(db_session)
    payload = UserCreate(email="duplicate@example.com", password="SecurePass123!", full_name="Analyst", role="analyst")
    service.create_user(payload)

    try:
        service.create_user(payload)
        assert False, "Expected HTTPException"
    except HTTPException as exc:
        assert exc.status_code == 409


def test_update_user(db_session):
    service = UserService(db_session)
    user = service.create_user(UserCreate(email="update@example.com", password="SecurePass123!", full_name="Original", role="analyst"))
    updated = service.update_user(user.id, UserUpdate(full_name="Updated Name", role="supervisor"))

    assert updated.full_name == "Updated Name"
    assert updated.role == "supervisor"
