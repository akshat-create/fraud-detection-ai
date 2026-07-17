from __future__ import annotations

from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import analytics_router, auth_router, chat_router, dashboard_router, fraud_router, history_router, reports_router, transactions_router, upload_router, users_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.core.security import hash_password
from app.db.base import Base  # noqa: F401
from app.db.session import SessionLocal, engine
from app.models.entities import User

configure_logging()
settings = get_settings()
app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(fraud_router)
app.include_router(upload_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)
app.include_router(history_router)
app.include_router(users_router)
app.include_router(transactions_router)
app.include_router(chat_router)
app.include_router(reports_router)


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == settings.demo_user_email).first()
        if existing is None:
            db.add(
                User(
                    email=settings.demo_user_email,
                    hashed_password=hash_password(settings.demo_user_password),
                    full_name=settings.demo_user_name,
                    role="analyst",
                )
            )
            db.commit()
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok", "service": settings.app_name, "timestamp": datetime.now(timezone.utc).isoformat()}
