from app.api.routes.analytics import router as analytics_router
from app.api.routes.auth import router as auth_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.history import router as history_router
from app.api.routes.fraud import router as fraud_router
from app.api.routes.reports import router as reports_router
from app.api.routes.users import router as users_router
from app.api.routes.transactions import router as transactions_router
from app.api.routes.upload import router as upload_router
from app.api.routes.chat import router as chat_router

__all__ = [
    "analytics_router",
    "auth_router",
    "dashboard_router",
    "history_router",
    "fraud_router",
    "reports_router",
    "users_router",
    "transactions_router",
    "upload_router",
    "chat_router",
]
