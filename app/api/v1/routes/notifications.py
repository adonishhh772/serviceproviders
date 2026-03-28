from uuid import UUID

import asyncio
import json

from fastapi import APIRouter, Depends, Header, Query, status
from fastapi.responses import StreamingResponse

from app.core.dependencies import get_auth_service, get_current_user, get_notification_service
from app.core.exceptions import AuthenticationException
from app.models.user import User
from app.schemas.notification import NotificationRead
from app.services.auth_service import AuthService
from app.services.notification_service import NotificationService
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/", response_model=PaginatedResult[NotificationRead])
async def list_notifications(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    notification_service: NotificationService = Depends(get_notification_service),
) -> PaginatedResult[NotificationRead]:
    notifications, total = await notification_service.list_notifications(
        user_id=current_user.id, page=page, page_size=page_size
    )
    return paginate(notifications, total, page, page_size)


@router.post(
    "/{notification_id}/read",
    response_model=NotificationRead,
    status_code=status.HTTP_200_OK,
)
async def mark_notification_read(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    notification_service: NotificationService = Depends(get_notification_service),
) -> NotificationRead:
    return await notification_service.mark_as_read(notification_id=notification_id, user_id=current_user.id)


@router.post("/read-all", status_code=status.HTTP_200_OK)
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    notification_service: NotificationService = Depends(get_notification_service),
) -> dict[str, int]:
    count = await notification_service.mark_all_as_read(user_id=current_user.id)
    return {"updated": count}


@router.get("/stream")
async def stream_notifications(
    token: str | None = Query(None),
    authorization: str | None = Header(default=None, alias="Authorization"),
    auth_service: AuthService = Depends(get_auth_service),
    notification_service: NotificationService = Depends(get_notification_service),
):
    user: User
    if token:
        user = await auth_service.get_current_user(token)
    elif authorization:
        scheme, _, credentials = authorization.partition(" ")
        if scheme.lower() != "bearer" or not credentials:
            raise AuthenticationException(detail="Invalid authorization header")
        user = await auth_service.get_current_user(credentials)
    else:
        raise AuthenticationException()

    queue = notification_service.subscribe(user.id)

    async def event_generator():
        try:
            while True:
                try:
                    notification = await asyncio.wait_for(queue.get(), timeout=30)
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
                    continue
                payload = notification.model_dump()
                data = json.dumps(payload, default=str)
                yield f"data: {data}\n\n"
        finally:
            notification_service.unsubscribe(user.id, queue)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
