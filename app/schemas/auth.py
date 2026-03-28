from pydantic import BaseModel, EmailStr

from app.utils.enums import ProviderTypeEnum, RoleEnum


class TokenPayload(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    phone: str | None = None
    provider_type: ProviderTypeEnum | None = None
    account_role: RoleEnum | None = None
