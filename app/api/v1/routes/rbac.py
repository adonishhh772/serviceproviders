from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import get_current_user, get_rbac_service, get_user_service, permission_guard
from app.schemas.rbac import PermissionRead, RoleAssignmentRequest, RoleRead
from app.services.rbac_service import RBACService
from app.services.user_service import UserService
from app.models.user import User

router = APIRouter(prefix="/rbac", tags=["rbac"])
require_rbac_manage = permission_guard(["rbac.manage"])


@router.get("/roles", response_model=list[RoleRead], dependencies=[Depends(require_rbac_manage)])
async def list_roles(rbac_service: RBACService = Depends(get_rbac_service)) -> list[RoleRead]:
    roles = await rbac_service.list_roles()
    return [RoleRead.model_validate(role) for role in roles]


@router.get("/permissions", response_model=list[PermissionRead], dependencies=[Depends(require_rbac_manage)])
async def list_permissions(rbac_service: RBACService = Depends(get_rbac_service)) -> list[PermissionRead]:
    permissions = await rbac_service.list_permissions()
    return [PermissionRead.model_validate(permission) for permission in permissions]


@router.post("/assign", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_rbac_manage)])
async def assign_role(
    payload: RoleAssignmentRequest,
    user_service: UserService = Depends(get_user_service),
    rbac_service: RBACService = Depends(get_rbac_service),
    current_user: User = Depends(get_current_user),
) -> Response:
    user = await user_service.get_user(payload.user_id)
    await rbac_service.assign_role_to_user(user, payload.role_name, actor_user_id=current_user.id)
    await rbac_service.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
