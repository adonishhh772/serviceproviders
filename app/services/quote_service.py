from collections.abc import Iterable
from uuid import UUID

from app.core.exceptions import AuthorizationException, ConflictException
from app.models.provider import ProviderProfile
from app.models.quote import Quote
from app.repositories.provider_repository import ProviderRepository
from app.repositories.quote_repository import QuoteRepository
from app.services.audit_log_service import AuditLogService
from app.services.notification_service import NotificationService
from app.utils.enums import NotificationTypeEnum, QuoteStatusEnum

ALLOWED_QUOTE_TRANSITIONS: dict[QuoteStatusEnum, set[QuoteStatusEnum]] = {
    QuoteStatusEnum.DRAFT: {QuoteStatusEnum.SUBMITTED},
    QuoteStatusEnum.SUBMITTED: {
        QuoteStatusEnum.ACCEPTED,
        QuoteStatusEnum.REJECTED,
        QuoteStatusEnum.EXPIRED,
        QuoteStatusEnum.WITHDRAWN,
    },
}


class QuoteService:
    def __init__(
        self,
        quote_repo: QuoteRepository,
        audit_service: AuditLogService,
        notification_service: NotificationService,
        provider_repo: ProviderRepository,
    ) -> None:
        self.quote_repo = quote_repo
        self.session = quote_repo.session
        self.audit_service = audit_service
        self.notification_service = notification_service
        self.provider_repo = provider_repo

    async def list_quotes(
        self,
        *,
        statuses: Iterable[QuoteStatusEnum] | None,
        provider_id: UUID | None,
        job_id: UUID | None,
        page: int,
        page_size: int,
    ) -> tuple[list[Quote], int]:
        offset = (page - 1) * page_size
        return await self.quote_repo.list_quotes(
            statuses=statuses,
            provider_id=provider_id,
            job_id=job_id,
            offset=offset,
            limit=page_size,
        )

    async def get_quote(self, quote_id: UUID) -> Quote:
        return await self.quote_repo.get(quote_id)

    async def create_quote(self, data: dict, actor_user_id: UUID | None) -> Quote:
        quote = await self.quote_repo.create(data)
        await self.quote_repo.add_status_history(
            quote=quote,
            old_status=None,
            new_status=quote.status,
            changed_by_user_id=None,
            note="Quote created",
        )
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="quote.create",
            entity_type="quote",
            entity_id=str(quote.id),
            metadata={"job_id": str(quote.job_id)},
        )
        await self.session.commit()
        await self.session.refresh(quote)
        return quote

    async def update_quote(
        self, quote_id: UUID, data: dict, provider: ProviderProfile | None = None, actor_user_id: UUID | None = None
    ) -> Quote:
        quote = await self.quote_repo.get(quote_id)
        if provider and quote.provider_id != provider.id:
            raise AuthorizationException(detail="Cannot update quote")
        updated = await self.quote_repo.save(quote, data)
        await self.audit_service.log_action(
            actor_user_id=actor_user_id or (provider.user_id if provider else None),
            action="quote.update",
            entity_type="quote",
            entity_id=str(quote_id),
            metadata={"fields": list(data.keys())},
        )
        await self.session.commit()
        return updated

    async def submit_quote(self, quote_id: UUID, provider: ProviderProfile) -> Quote:
        quote = await self.quote_repo.get(quote_id)
        await self._ensure_owner(quote, provider)
        await self._update_status(quote, QuoteStatusEnum.SUBMITTED, changed_by=provider.user_id)
        await self.audit_service.log_action(
            actor_user_id=provider.user_id,
            action="quote.submit",
            entity_type="quote",
            entity_id=str(quote.id),
            metadata={"job_id": str(quote.job_id)},
        )
        await self.session.refresh(quote)
        return quote

    async def withdraw_quote(self, quote_id: UUID, provider: ProviderProfile) -> Quote:
        quote = await self.quote_repo.get(quote_id)
        await self._ensure_owner(quote, provider)
        await self._update_status(quote, QuoteStatusEnum.WITHDRAWN, changed_by=provider.user_id)
        await self.audit_service.log_action(
            actor_user_id=provider.user_id,
            action="quote.withdraw",
            entity_type="quote",
            entity_id=str(quote.id),
            metadata={"job_id": str(quote.job_id)},
        )
        await self.session.refresh(quote)
        return quote

    async def _update_status(self, quote: Quote, new_status: QuoteStatusEnum, changed_by: UUID | None) -> None:
        current = quote.status
        if current == new_status:
            return
        if not self._is_transition_allowed(current, new_status):
            raise ConflictException(detail=f"Invalid transition from {current} to {new_status}")
        quote.status = new_status
        await self.quote_repo.save(quote, {"status": new_status})
        await self.quote_repo.add_status_history(
            quote=quote,
            old_status=current,
            new_status=new_status,
            changed_by_user_id=changed_by,
            note=None,
        )
        await self.audit_service.log_action(
            actor_user_id=changed_by,
            action="quote.status.update",
            entity_type="quote",
            entity_id=str(quote.id),
            metadata={"from": current, "to": new_status},
        )
        if self.notification_service:
            provider = await self.provider_repo.get(quote.provider_id)
            await self.notification_service.create_notification(
                user_id=provider.user_id,
                title="Quote status updated",
                message=f"Quote for job {quote.job_id} changed to {new_status.value}",
                notif_type=NotificationTypeEnum.QUOTE_STATUS,
                related_entity_type="quote",
                related_entity_id=str(quote.id),
            )
        await self.session.commit()

    def _is_transition_allowed(self, current: QuoteStatusEnum, new_status: QuoteStatusEnum) -> bool:
        allowed = ALLOWED_QUOTE_TRANSITIONS.get(current, set())
        return new_status in allowed

    async def _ensure_owner(self, quote: Quote, provider: ProviderProfile) -> None:
        if quote.provider_id != provider.id:
            raise AuthorizationException(detail="Cannot access this quote")
