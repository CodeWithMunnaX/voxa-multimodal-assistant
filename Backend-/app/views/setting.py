from pydantic import ConfigDict
from pydantic import Field, field_validator
from pydantic import BaseModel
from typing import Optional

class SettingResponse(BaseModel):
    id: str
    user_id: str
    theme: str
    language: str
    ai_response_style: str
    voice_enabled: bool
    voice_speed: str
    voice_gender: str
    notifications_enabled: bool
    auto_save_chat: bool
    default_upload_folder: str

    model_config = ConfigDict(from_attributes=True)

class SettingUpdate(BaseModel):
    theme: Optional[str] = None
    language: Optional[str] = None
    ai_response_style: Optional[str] = None
    voice_enabled: Optional[bool] = None
    voice_speed: Optional[str] = None
    voice_gender: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    auto_save_chat: Optional[bool] = None
    default_upload_folder: Optional[str] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=100)
    avatar_url: Optional[str] = Field(default=None, max_length=512)

    @field_validator("avatar_url")
    @classmethod
    def https_only(cls, v: Optional[str]) -> Optional[str]:
        if v and not v.startswith("https://"):
            raise ValueError("Picture link must start with https://")
        return v

class PasswordChangeRequest(BaseModel):
    current_password: str = Field(max_length=72)
    new_password: str = Field(min_length=8, max_length=72)

class UserProfileResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    role: str
    avatar_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
