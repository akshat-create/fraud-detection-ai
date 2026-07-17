from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.entities import User
from app.schemas.users import UserResponse, UserUpdate
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserResponse])
def list_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[UserResponse]:
    return [UserResponse.model_validate(user) for user in UserService(db).list_users()]


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> UserResponse:
    user = UserService(db).get_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return UserResponse.model_validate(user)


@router.patch("/{user_id}", response_model=UserResponse)
def update_user(user_id: str, payload: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> UserResponse:
    user = UserService(db).update_user(user_id, payload)
    return UserResponse.model_validate(user)


@router.delete("/{user_id}", response_model=UserResponse)
def disable_user(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> UserResponse:
    user = UserService(db).disable_user(user_id)
    return UserResponse.model_validate(user)
