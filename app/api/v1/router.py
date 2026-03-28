from fastapi import APIRouter

from app.api.v1.routes import (
    account,
    audit_logs,
    auth,
    dashboard,
    job_messages,
    jobs,
    notifications,
    providers,
    quotes,
    rbac,
    services,
    users,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(rbac.router)
api_router.include_router(providers.router)
api_router.include_router(services.router)
api_router.include_router(jobs.router)
api_router.include_router(job_messages.router)
api_router.include_router(quotes.router)
api_router.include_router(dashboard.router)
api_router.include_router(notifications.router)
api_router.include_router(audit_logs.router)
api_router.include_router(account.router)
