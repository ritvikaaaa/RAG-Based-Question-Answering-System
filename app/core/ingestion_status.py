"""
In-memory ingestion status tracker.
Tracks per-document ingestion state so the frontend can poll.
"""
import time
from enum import Enum
from typing import Dict, Optional


class IngestionState(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    DONE = "done"
    FAILED = "failed"


class IngestionStatus:
    def __init__(self):
        self._store: Dict[str, dict] = {}

    def set(self, document_id: str, state: IngestionState, detail: str = ""):
        self._store[document_id] = {
            "state": state,
            "detail": detail,
            "updated_at": time.time(),
        }

    def get(self, document_id: str) -> Optional[dict]:
        return self._store.get(document_id)

    def cleanup_old(self, max_age_seconds: int = 3600):
        """Evict entries older than max_age_seconds to prevent unbounded growth."""
        now = time.time()
        self._store = {
            doc_id: entry
            for doc_id, entry in self._store.items()
            if now - entry["updated_at"] < max_age_seconds
        }


# Module-level singleton
ingestion_status = IngestionStatus()
