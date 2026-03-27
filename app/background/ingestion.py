from app.services.loader import load_text
from app.services.chunker import chunk_text
from app.core.config import settings
from app.core.ingestion_status import ingestion_status, IngestionState


def ingest_document(file_path: str, document_id: str):
    """
    Background task: load → chunk → embed → store.
    Uses shared singletons from dependencies — no cold model reload,
    no separate VectorStore instance (eliminates write race condition).
    """
    ingestion_status.set(document_id, IngestionState.PROCESSING)

    try:
        text = load_text(file_path)

        if not text or len(text) < 50:
            ingestion_status.set(
                document_id, IngestionState.FAILED,
                detail="Insufficient extractable text"
            )
            print(f"[INGESTION WARNING] Document {document_id} has insufficient text")
            return

        chunks = chunk_text(text, chunk_size=500, overlap=100)

        # Use the shared singletons — clean import, no circular dependency
        from app.core.dependencies import embedder, vector_store
        embeddings = embedder.embed_texts(chunks)
        vector_store.add(embeddings, chunks, document_id)

        ingestion_status.set(document_id, IngestionState.DONE)
        ingestion_status.cleanup_old()

        print(f"[INGESTION] Document {document_id}: {len(chunks)} chunks stored")

    except Exception as e:
        ingestion_status.set(document_id, IngestionState.FAILED, detail=str(e))
        print(f"[INGESTION ERROR] Document {document_id}: {e}")
        raise