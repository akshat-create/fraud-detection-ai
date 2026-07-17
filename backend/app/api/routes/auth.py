from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.security import create_access_token, verify_password
from app.models.entities import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.users import UserCreate, UserResponse
from app.services.user_service import UserService

router = APIRouter(tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = UserService(db).authenticate(payload.email, payload.password)
    token = create_access_token(user.email)
    return TokenResponse(access_token=token, user_id=user.id, email=user.email, full_name=user.full_name, role=user.role)


@router.post("/signup", response_model=UserResponse, status_code=201)
def signup(payload: UserCreate, db: Session = Depends(get_db)) -> UserResponse:
    user = UserService(db).create_user(payload)
    return UserResponse.model_validate(user)
