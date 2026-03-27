from pydantic import BaseModel
from app.core.ingestion_status import IngestionState


class DocumentUploadResponse(BaseModel):
    document_id: str
    status: str
    message: str


class DocumentStatusResponse(BaseModel):
    document_id: str
    state: IngestionState
    detail: str = ""
