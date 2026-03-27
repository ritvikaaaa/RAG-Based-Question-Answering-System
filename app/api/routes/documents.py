from fastapi import APIRouter, UploadFile, File, BackgroundTasks, Request, HTTPException
from app.core.rate_limiter import rate_limit_upload
from app.utils.file_utils import save_uploaded_file
from app.background.ingestion import ingest_document
from app.core.config import settings
from app.core.ingestion_status import ingestion_status, IngestionState
from app.schemas.document import DocumentUploadResponse, DocumentStatusResponse

router = APIRouter()


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    rate_limit_upload(request)

    document_id, file_path = await save_uploaded_file(
        settings.UPLOAD_DIR, file
    )

    # Mark as pending before background task starts
    ingestion_status.set(document_id, IngestionState.PENDING)

    background_tasks.add_task(
        ingest_document,
        file_path,
        document_id
    )

    return DocumentUploadResponse(
        document_id=document_id,
        status="uploaded",
        message="Document ingestion started in background"
    )


@router.get("/{document_id}/status", response_model=DocumentStatusResponse)
async def get_document_status(document_id: str):
    entry = ingestion_status.get(document_id)

    if not entry:
        raise HTTPException(status_code=404, detail="Document not found")

    return DocumentStatusResponse(
        document_id=document_id,
        state=entry["state"],
        detail=entry.get("detail", ""),
    )