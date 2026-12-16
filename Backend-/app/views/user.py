from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserCreate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=100)
    email: EmailStr
    # bcrypt only reads the first 72 bytes, so longer passwords are refused
    password: str = Field(min_length=8, max_length=72)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: Optional[str]) -> Optional[str]:
        return v.strip() or None if v else None


class UserLogin(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(max_length=72)
    remember_me: bool = False


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    name: Optional[str] = None
    role: str
    avatar_url: Optional[str] = None
    is_active: bool
    is_verified: bool
    created_at: datetime


class StandardUserResponse(BaseModel):
    success: bool = True
    data: UserResponse
