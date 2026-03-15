from fastapi import APIRouter, Depends

from app.core.dependencies import (
    get_current_user,
    get_dashboard_service,
    get_provider_service,
    permission_guard,
)
from app.models.user import User
from app.schemas.dashboard import AdminDashboardSummary, ProviderDashboardSummary
from app.services.dashboard_service import DashboardService
from app.services.provider_service import ProviderService

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/admin", response_model=AdminDashboardSummary, dependencies=[Depends(permission_guard(["dashboard.read_admin"]))])
async def admin_dashboard(
    dashboard_service: DashboardService = Depends(get_dashboard_service),
) -> AdminDashboardSummary:
    return await dashboard_service.get_admin_summary()


@router.get("/provider", response_model=ProviderDashboardSummary, dependencies=[Depends(permission_guard(["dashboard.read_provider"]))])
async def provider_dashboard(
    current_user: User = Depends(get_current_user),
    dashboard_service: DashboardService = Depends(get_dashboard_service),
    provider_service: ProviderService = Depends(get_provider_service),
) -> ProviderDashboardSummary:
    provider = await provider_service.get_self_provider(current_user)
    return await dashboard_service.get_provider_summary(provider_id=provider.id)
