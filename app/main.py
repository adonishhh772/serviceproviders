from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.health import router as health_router
from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.error_handlers import register_exception_handlers
from app.core.logging import setup_logging
from app.core.middleware import RequestIDMiddleware


settings = get_settings()


@asynccontextmanager
def lifespan(app: FastAPI):  # pragma: no cover - framework hook
    setup_logging()
    yield


def get_application() -> FastAPI:
    app = FastAPI(title=settings.project_name, version="0.1.0", lifespan=lifespan)
    app.add_middleware(RequestIDMiddleware)
    register_exception_handlers(app)
    app.include_router(health_router)
    app.include_router(api_router, prefix="/api/v1")
    return app


app = get_application()
