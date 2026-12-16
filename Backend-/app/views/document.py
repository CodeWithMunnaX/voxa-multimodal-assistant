from pydantic import ConfigDict
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class DocumentCreate(BaseModel):
    filename: str = Field(max_length=255)
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    extracted_text: Optional[str] = Field(default=None, max_length=60000)
    chat_id: Optional[str] = None
    cloudinary_url: Optional[str] = None
    cloudinary_public_id: Optional[str] = None

class DocumentResponse(BaseModel):
    id: str
    filename: str
    file_size: Optional[int]
    file_type: Optional[str]
    chat_id: Optional[str]
    cloudinary_url: Optional[str]
    cloudinary_public_id: Optional[str]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class StandardDocumentResponse(BaseModel):
    success: bool = True
    data: DocumentResponse

class StandardDocumentsResponse(BaseModel):
    success: bool = True
    data: List[DocumentResponse]
