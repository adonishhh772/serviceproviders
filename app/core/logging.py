import logging
import sys

from loguru import logger

from app.core.config import get_settings
from app.core.context import get_request_id


class InterceptHandler(logging.Handler):
    def emit(self, record: logging.LogRecord) -> None:  # pragma: no cover - integration boilerplate
        logger_opt = logger.opt(depth=6, exception=record.exc_info)
        logger_opt.log(record.levelname, record.getMessage())


class RequestIdFilter:
    def __call__(self, record: dict) -> bool:  # pragma: no cover - logging hook
        record.setdefault("extra", {})
        record["extra"]["request_id"] = get_request_id() or "-"
        return True


def setup_logging() -> None:
    settings = get_settings()

    logging.root.handlers = [InterceptHandler()]
    logging.root.setLevel(settings.log_level)

    logger.remove()
    logger.add(
        sys.stdout,
        level=settings.log_level,
        enqueue=True,
        backtrace=False,
        diagnose=False,
        format="{time:YYYY-MM-DD HH:mm:ss.SSS} | {level: <8} | req_id={extra[request_id]} | {message}",
        filter=RequestIdFilter(),
    )
