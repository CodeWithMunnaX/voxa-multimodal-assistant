from pydantic import ConfigDict
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class MessageBase(BaseModel):
    role: str
    content: str

class MessageResponse(MessageBase):
    id: str
    chat_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ChatCreate(BaseModel):
    title: Optional[str] = Field(default="New Chat", max_length=200)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=30000)

class ChatResponse(BaseModel):
    id: str
    title: Optional[str] = None
    created_at: datetime
    messages: List[MessageResponse] = []

    model_config = ConfigDict(from_attributes=True)

class StandardChatResponse(BaseModel):
    success: bool = True
    data: ChatResponse

class StandardChatsResponse(BaseModel):
    success: bool = True
    data: List[ChatResponse]

class StandardMessageResponse(BaseModel):
    success: bool = True
    data: MessageResponse
